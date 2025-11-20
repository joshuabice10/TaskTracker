from flask import Flask, g
from flask import request
from tasksDB import tasksDB
from usersDB import usersDB
import bcrypt
from session_store import SessionStore

app = Flask(__name__)
session_store = SessionStore()

@app.before_request
def load_session_data():
    auth_header = request.headers.get("Authorization")
    if auth_header and auth_header.startswith("Bearer "):
        session_id = auth_header.removeprefix("Bearer ")
    else:
        session_id = None

    if session_id:
        session_data = session_store.get_session_data(session_id)
        print("The session data is", session_data)

    if session_id == None or session_data == None:
        session_id = session_store.create_session()
        session_data = session_store.get_session_data(session_id)

    g.session_id = session_id
    g.session_data = session_data
    

@app.route("/tasks/<int:id>", methods=["OPTIONS"])
def do_preflight(id):
    return '', 204, {"Access-Control-Allow-Origin": "*", 
                     "Access-Control-Allow-Methods": "PUT, DELETE",
                     "Access-Control-Allow-Headers": "Content-Type"}

@app.route("/sessions", methods=["OPTIONS"])
def do_second_preflight():
    return '', 204, {"Access-Control-Allow-Origin": "*", 
                     "Access-Control-Allow-Methods": "GET,OPTIONS,PUT,DELETE",
                     "Access-Control-Allow-Headers": "Content-Type, Authorization"}

@app.route("/sessions/settings", methods=["OPTIONS"])
def do_third_preflight():
    return '', 204, {"Access-Control-Allow-Origin": "*", 
                     "Access-Control-Allow-Methods": "GET,OPTIONS,PUT",
                     "Access-Control-Allow-Headers": "Content-Type, Authorization"}

@app.route("/tasks", methods=["GET"])
def get_tasks():
    db = tasksDB("tasks.db")
    tasks = db.read_all_records()
    if tasks:
        return tasks, 200, {"Access-Control-Allow-Origin":"*"}
    else:
        return "Could not get the list of tasks", 404, {"Access-Control-Allow-Origin":"*"}

@app.route("/tasks/<int:id>", methods=["PUT"])
def edit_task(id):
    db = tasksDB("tasks.db")
    task = db.get_record(id)

    title = request.form["title"]
    description = request.form["description"]
    completion = request.form["completion"]


    if task:
        data = {"title": title,
        "description": description,
        "completion": completion}
        db.edit_record(id, data)

        return "Edited", 200, {"Access-Control-Allow-Origin":"*"}
    else:
        return "Cannot edit task with id: {id}", 404, {"Access-Control-Allow-Origin":"*"}

@app.route("/tasks/<int:id>", methods=["DELETE"])
def delete_trail(id):
    db = tasksDB("tasks.db")
    task = db.get_record(id)
    if task:
        db.delete_record(id)
        return "Deleted", 200, {"Access-Control-Allow-Origin":"*"}
    else:
        return "Could not delete the task", 404, {"Access-Control-Allow-Origin":"*"}

@app.route("/tasks", methods=["POST"])
def create_task():
    db = tasksDB("tasks.db")
    data = {"title": request.form["title"],
    "description": request.form["description"]}
    if data:
        db.save_record(data)

        return 'Create', 201, {"Access-Control-Allow-Origin":"*"}
    else:
        return "Could not create task", 404, {"Access-Control-Allow-Origin":"*"}
    
@app.route("/tasks/register", methods=["POST"])
def register():
    db = usersDB("users.db")
    first_name = request.form["first_name"]
    last_name = request.form["last_name"]
    email = request.form["email"]
    password = request.form["password"]
    
    print({password})
    
    existing_user = db.get_user(email)
    if existing_user:
        return "Email already exists", 409, {"Access-Control-Allow-Origin": "*"}
    
    hashed_password = bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt())
        
    data = {
        "first_name": first_name,
        "last_name": last_name,
        "email": email,
        "password": hashed_password.decode('utf-8')
    }
    db.create_user(data)
    return "Registration successful", 201, {"Access-Control-Allow-Origin": "*"}
    
@app.route("/tasks/login", methods=["POST"])
def login():
    db = usersDB("users.db")
    email = request.form["email"]
    password = request.form["password"]
    
    user = db.get_user(email)
    
    if not user:
        return "Invalid credentials", 401, {"Access-Control-Allow-Origin": "*"}
    
    stored_hash = user["password"].encode('utf-8')
    
    password_bytes = password.encode('utf-8')
    
    if bcrypt.checkpw(password_bytes, stored_hash):
        g.session_data["user_id"] = email
        print("I just set the g.session_data to ", g.session_data)
        return {"msg": "Valid email", "id": g.session_id}, 200, {"Access-Control-Allow-Origin": "*"}
    else:
        return "Invalid credentials", 401, {"Access-Control-Allow-Origin": "*"}
    
@app.route("/sessions", methods=["GET"])
def retrieveSession():
    load_session_data()
    return {
        "id": g.session_id,
        "data": g.session_data
    }, 200, {"Access-Control-Allow-Origin": "*"}

@app.route("/sessions", methods=["DELETE"])
def deleteSessionData():
    print("Deleting session...")

    auth = request.headers.get("Authorization", "")
    if not auth.startswith("Bearer "):
        return "No session provided", 400, {"Access-Control-Allow-Origin": "*"}

    session_id = auth.split(" ")[1]
    session_file = f"sessions/{session_id}.json"

    import os
    if os.path.exists(session_file):
        os.remove(session_file)
        print("Session file deleted")

    return "Deleted", 200, {"Access-Control-Allow-Origin": "*"}

@app.route("/sessions/settings", methods=["PUT"])
def setLogoDisplay():
    load_session_data()
    display = request.form['display']
    g.session_data['logoDisplay'] = display
    return "Logo display saved", 200, {"Access-Control-Allow-Origin": "*"}


if __name__ == "__main__":
    app.run()
