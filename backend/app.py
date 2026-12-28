
import os
from pathlib import Path

import mysql.connector
from dotenv import load_dotenv
from flask import Flask, jsonify, request
from flask_cors import CORS

# Load environment variables from .env
BASE_DIR = Path(__file__).resolve().parent
load_dotenv(BASE_DIR / ".env", override=True)

# Flask application setup
app = Flask(__name__)
CORS(app)


# MySQL database connection


def get_db_connection():
    db_password = os.getenv("DB_PASSWORD")

    if not db_password:
        raise ValueError("DB_PASSWORD is missing or empty in .env")

    return mysql.connector.connect(
        host=os.getenv("DB_HOST", "127.0.0.1"),
        port=int(os.getenv("DB_PORT", "3306")),
        user=os.getenv("DB_USER"),
        password=db_password,
        database=os.getenv("DB_NAME")
    )


# Home API
@app.route("/", methods=["GET"])
def home():
    return jsonify({
        "message": "Welcome to TeamDesk API!",
        "status": "Running successfully"
    })


# Database connection test
@app.route("/db-test", methods=["GET"])
def db_test():
    connection = None
    cursor = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor()

        cursor.execute("SELECT DATABASE()")
        database_name = cursor.fetchone()[0]

        return jsonify({
            "message": "MySQL connected successfully!",
            "database": database_name,
            "status": "Connected"
        })

    except Exception:
        app.logger.exception("MySQL connection failed")

        return jsonify({
            "message": "Database connection failed",
            "error": "Check database credentials and MySQL server."
        }), 500

    finally:
        if cursor:
            cursor.close()

        if connection and connection.is_connected():
            connection.close()


# Get all employees
@app.route("/employees", methods=["GET"])
def get_employees():
    connection = None
    cursor = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)

        cursor.execute("""
            SELECT id, name, email, designation,
                   department, salary, created_at
            FROM employees
            ORDER BY id DESC
        """)

        employees = cursor.fetchall()

        return jsonify(employees), 200

    except Exception:
        app.logger.exception("Failed to fetch employees")
        return jsonify({"error": "Unable to fetch employees"}), 500

    finally:
        if cursor:
            cursor.close()
        if connection and connection.is_connected():
            connection.close()


# Add a new employee
@app.route("/employees", methods=["POST"])
def add_employee():
    data = request.get_json(silent=True) or {}

    required_fields = ["name", "email"]

    for field in required_fields:
        if not data.get(field):
            return jsonify({
                "error": f"{field} is required"
            }), 400

    connection = None
    cursor = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor()

        query = """
            INSERT INTO employees
            (name, email, designation, department, salary)
            VALUES (%s, %s, %s, %s, %s)
        """

        values = (
            data["name"],
            data["email"],
            data.get("designation"),
            data.get("department"),
            data.get("salary")
        )

        cursor.execute(query, values)
        connection.commit()

        return jsonify({
            "message": "Employee added successfully!",
            "employee_id": cursor.lastrowid
        }), 201

    except mysql.connector.IntegrityError:
        return jsonify({
            "error": "Email already exists"
        }), 409

    except Exception:
        app.logger.exception("Failed to add employee")
        return jsonify({"error": "Unable to add employee"}), 500

    finally:
        if cursor:
            cursor.close()
        if connection and connection.is_connected():
            connection.close()


# Update an employee
@app.route("/employees/<int:employee_id>", methods=["PUT"])
def update_employee(employee_id):
    data = request.get_json(silent=True) or {}

    allowed_fields = [
        "name", "email", "designation", "department", "salary"
    ]

    updates = {
        field: data[field]
        for field in allowed_fields
        if field in data
    }

    if not updates:
        return jsonify({"error": "No fields provided to update"}), 400

    connection = None
    cursor = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor()

        set_clause = ", ".join(
            f"{field} = %s" for field in updates
        )

        values = list(updates.values())
        values.append(employee_id)

        query = f"""
            UPDATE employees
            SET {set_clause}
            WHERE id = %s
        """

        cursor.execute(query, values)
        connection.commit()

        if cursor.rowcount == 0:
            return jsonify({
                "message": "Employee not found or no changes made"
            }), 404

        return jsonify({
            "message": "Employee updated successfully!"
        }), 200

    except mysql.connector.IntegrityError:
        return jsonify({"error": "Email already exists"}), 409

    except Exception:
        app.logger.exception("Failed to update employee")
        return jsonify({"error": "Unable to update employee"}), 500

    finally:
        if cursor:
            cursor.close()
        if connection and connection.is_connected():
            connection.close()


# Delete an employee
@app.route("/employees/<int:employee_id>", methods=["DELETE"])
def delete_employee(employee_id):
    connection = None
    cursor = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor()

        cursor.execute(
            "DELETE FROM employees WHERE id = %s",
            (employee_id,)
        )

        connection.commit()

        if cursor.rowcount == 0:
            return jsonify({"error": "Employee not found"}), 404

        return jsonify({
            "message": "Employee deleted successfully!"
        }), 200

    except Exception:
        app.logger.exception("Failed to delete employee")
        return jsonify({"error": "Unable to delete employee"}), 500

    finally:
        if cursor:
            cursor.close()
        if connection and connection.is_connected():
            connection.close()


# Run application
if __name__ == "__main__":
    app.run(
        host="127.0.0.1",
        port=5000,
        debug=True
    )
