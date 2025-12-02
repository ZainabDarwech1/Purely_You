from app import app, db
from app.models.models import User

def create_admins():
    with app.app_context():
        # Create or update Zainab admin
        zainab = User.query.filter_by(username='zainab').first()
        if not zainab:
            zainab = User(username='zainab', email='zainab@example.com', is_admin=True)
            zainab.set_password('12345678')
            db.session.add(zainab)
            print("Created Zainab admin")

        # Create or update Shahd admin
        shahd = User.query.filter_by(username='shahd').first()
        if not shahd:
            shahd = User(username='shahd', email='shahd@example.com', is_admin=True)
            shahd.set_password('12345678')
            db.session.add(shahd)
            print("Created Shahd admin")

        db.session.commit()
        print("Admins created successfully")

if __name__ == '__main__':
    create_admins()