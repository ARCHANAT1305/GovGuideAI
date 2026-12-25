import os
from sqlalchemy import create_engine, MetaData, Table, select, func
from app.database import Base, engine
from app import models

SOURCE_URL = "sqlite:///./govguide.db"

source_engine = create_engine(SOURCE_URL)

tables_to_migrate = ["users", "schemes", "applications"]

# Create PostgreSQL tables using existing models
Base.metadata.create_all(bind=engine)

source_metadata = MetaData()
source_metadata.reflect(bind=source_engine)

target_metadata = MetaData()
target_metadata.reflect(bind=engine)

try:
    with engine.begin() as target_conn:

        # Never overwrite an existing PostgreSQL database
        for table_name in tables_to_migrate:
            target_table = target_metadata.tables[table_name]
            count = target_conn.execute(
                select(func.count()).select_from(target_table)
            ).scalar_one()

            if count > 0:
                raise Exception(
                    f"PostgreSQL table '{table_name}' is not empty. "
                    "Migration stopped."
                )

        for table_name in tables_to_migrate:
            source_table = source_metadata.tables[table_name]
            target_table = target_metadata.tables[table_name]

            source_columns = set(source_table.columns.keys())
            target_columns = set(target_table.columns.keys())
            common_columns = source_columns & target_columns

            rows = source_engine.connect().execute(
                select(source_table)
            ).mappings().all()

            records = [
                {
                    column: row[column]
                    for column in common_columns
                }
                for row in rows
            ]

            if records:
                target_conn.execute(
                    target_table.insert(),
                    records
                )

            print(f"{table_name}: migrated {len(records)} records")

        # Reset PostgreSQL ID sequences
        for table_name in tables_to_migrate:
            target_conn.exec_driver_sql(
                f"""
                SELECT setval(
                    pg_get_serial_sequence('"{table_name}"', 'id'),
                    COALESCE((SELECT MAX(id) FROM "{table_name}"), 1),
                    EXISTS (SELECT 1 FROM "{table_name}")
                )
                """
            )

    print("Migration completed successfully!")

finally:
    source_engine.dispose()