import sqlite3

def dict_factory(cursor, row):
    fields = []
    for column in cursor.description:
        fields.append(column[0])

    result_dict = {}
    for i in range(len(fields)):
        result_dict[fields[i]] = row[i]

    return result_dict

class usersDB: 

    def __init__(self, dbfilename):
        self.dbfilename = dbfilename
        self.connection = sqlite3.connect(dbfilename)
        self.cursor = self.connection.cursor()

    def read_all_records(self):
        self.cursor.execute("SELECT * FROM tasks")
        rows = self.cursor.fetchall()
        all = []
        for row in rows:
            d = dict_factory(self.cursor, row)
            all.append(d)
        return all
    
    def get_user(self, email):
        self.cursor.execute("SELECT * FROM users WHERE email = ?;", [email])
        row = self.cursor.fetchone()
        if row is None:
            return None
        return dict_factory(self.cursor, row)

    def create_user(self, record):
        data = [record["first_name"], record["last_name"], record["email"], record["password"]]
        self.cursor.execute("INSERT INTO users (first_name, last_name, email, password) VALUES (?, ?, ?, ?);", data)
        self.connection.commit()

    def delete_record(self, id):
        self.cursor.execute("DELETE FROM tasks WHERE id = ?;", [id])
        self.connection.commit()

    def edit_record(self, id, record):
        data = [record["title"], record["description"], record["completion"], id]

        self.cursor.execute("UPDATE tasks SET title=?, description=?, completion=? WHERE id = ?;", data)
        self.connection.commit()

    def close(self):
        self.connection.close()