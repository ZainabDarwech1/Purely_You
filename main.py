from flask import Flask, render_template, request , session
from app.forms.forms import SkinTestForm, HairTestForm , AddProductForm
from flask import Flask, request, jsonify, redirect, url_for
from app.models.models import db, User , CartItem, WishlistItem, ProductRating , Appointment,Product
from flask_login import current_user, login_required , LoginManager ,logout_user,login_user
from flask import abort


app = Flask(__name__, static_folder='static')
app.secret_key = 'any_secret_key_you_choose'  # Needed for Flask-WTF CSRF protection
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///yourdatabase.db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
app.config["SECRET_KEY"] = "supersecretkey"
app.config['SECURITY_PASSWORD_HASH'] = 'argon2'
app.config['SECURITY_PASSWORD_SALT'] = 'your_password_salt'

db.init_app(app)

login_manager = LoginManager()
login_manager.init_app(app)
login_manager.login_view = 'login'  # login route name

@login_manager.user_loader
def load_user(user_id):
    return db.session.get(User, int(user_id))


@login_manager.unauthorized_handler
def unauthorized_callback():
    # Check if the request is AJAX or fetch() (JSON)
    if request.is_json or request.headers.get('X-Requested-With') == 'XMLHttpRequest':
        return jsonify({'success': False, 'message': 'Login required'}), 401
    # Otherwise do a regular redirect for non-AJAX requests
    return redirect(url_for('login'))


# Routes
@app.route('/')
def login():
    return render_template('login.html')
@app.route('/home')
def home():
    return render_template('home.html')
@app.route('/skin')
def skin():
    skin_products = Product.query.filter_by(category='skin').all()
    return render_template('skinpage.html', products=skin_products)
@app.route('/profile')
@login_required
def profile():
    return render_template('profile.html', user=current_user)
@app.route('/drs')
def drs():
    return render_template('drs.html')
@app.route('/hair')
def hair():
    hair_products = Product.query.filter_by(category='hair').all()
    return render_template('hairpage.html', products=hair_products)

@app.route('/makeup')
def makeup():
    makeup_products = Product.query.filter_by(category='makeup').all()
    return render_template('makeup.html', products=makeup_products)
@app.route('/offers')
def offers():
    return render_template('offers.html')
@app.route('/ourStory')
def ourStory():
    return render_template('ourstory.html')

@app.route('/tests', methods=['GET', 'POST'])
@login_required
def tests():
    skin_form = SkinTestForm()
    hair_form = HairTestForm()

    skin_result = None
    hair_result = None

    if skin_form.validate_on_submit() and skin_form.submit.data:
        # Determine skin result
        skin_answers = [skin_form.q1.data, skin_form.q2.data, skin_form.q3.data, skin_form.q4.data, skin_form.q5.data]
        skin_result = max(set(skin_answers), key=skin_answers.count)
        current_user.skin_result = skin_result
        db.session.commit()
        print("✅ Skin result saved:", skin_result)


    if hair_form.validate_on_submit() and hair_form.submit.data:
        # Determine hair result
        hair_answers = [hair_form.q1.data, hair_form.q2.data, hair_form.q3.data, hair_form.q4.data, hair_form.q5.data]
        hair_result = max(set(hair_answers), key=hair_answers.count)
        current_user.hair_result = hair_result
        db.session.commit()
        print("✅ Hair result saved:", hair_result)


    return render_template('tests.html', skin_form=skin_form, hair_form=hair_form,skin_result=current_user.skin_result,hair_result=current_user.hair_result)
@app.route('/api/signup', methods=['POST'])
def signup():
    data = request.get_json()
    username = data.get('username')
    email = data.get('email')
    password = data.get('password')

    if User.query.filter_by(email=email).first():
        return jsonify({'success': False, 'message': 'Email already registered'}), 409

    user = User(username=username, email=email)
    user.set_password(password)
    db.session.add(user)
    db.session.commit()

    login_user(user)  # ✅ Automatically logs in the user
    session['user_id'] = user.id  # ✅ Ensures session is set

    return jsonify({'success': True, 'is_admin': user.is_admin})


@app.route('/api/login', methods=['POST'])
def api_login():
    data = request.get_json()
    email = data.get('email')
    password = data.get('password')
    user = User.query.filter_by(email=email).first()
    if user and user.check_password(password):
        login_user(user)  # <-- Add this line
        session['user_id'] = user.id  # optional if using flask_login
        return jsonify({'success': True, 'is_admin': user.is_admin})
    else:
        return jsonify({'success': False, 'message': 'Invalid credentials'}), 401


@app.route('/cart')
def cart():
    user_id = session.get('user_id')  # assuming user_id is stored in session after login
    if not user_id:
        return redirect(url_for('login'))
    items = CartItem.query.filter_by(user_id=user_id).all()
    total = sum(item.price * item.quantity for item in items)
    return render_template('cart.html', items=items, total=total)
@app.route('/add_to_cart', methods=['POST'])
@login_required
def add_to_cart():
    data = request.get_json()
    title = data.get('title')
    price = data.get('price')
    quantity = data.get('quantity', 1)

    if not title or not price:
        return jsonify({'success': False, 'message': 'Missing product data'}), 400

    # Check if item already exists in cart for this user
    existing_item = CartItem.query.filter_by(user_id=current_user.id, product_name=title).first()

    if existing_item:
        # Item exists: update the quantity
        existing_item.quantity += quantity
        db.session.commit()
        return jsonify({'success': True, 'message': 'Quantity updated'})
    else:
        # Item doesn't exist: create new
        new_item = CartItem(product_name=title, price=price, quantity=quantity, user_id=current_user.id)
        db.session.add(new_item)
        db.session.commit()
        return jsonify({'success': True, 'message': 'Item added'})


@app.route('/remove-from-cart/<int:item_id>', methods=['DELETE'])
def remove_from_cart(item_id):
    if 'user_id' not in session:
        return jsonify({'success': False, 'message': 'Unauthorized'}), 401
    item = CartItem.query.filter_by(id=item_id, user_id=session['user_id']).first()
    if item:
        db.session.delete(item)
        db.session.commit()
        return jsonify({'success': True})
    return jsonify({'success': False, 'message': 'Item not found'}), 404
@app.route('/get-cart')
def get_cart():
    if 'user_id' not in session:
        return jsonify([])  # If user isn't logged in, return empty list
    items = CartItem.query.filter_by(user_id=session['user_id']).all()
    # ✅ Include "id" in each cart item
    cart_data = [
        {
            "id": item.id,  # ✅ Add this line!
            "name": item.product_name,
            "price": item.price,
            "quantity": item.quantity
        }
        for item in items
    ]
    return jsonify(cart_data)
@app.route('/clear-cart', methods=['POST'])
def clear_cart():
    if 'user_id' not in session:
        return jsonify({'success': False}), 401
    CartItem.query.filter_by(user_id=session['user_id']).delete()
    db.session.commit()
    return jsonify({'success': True})

@app.route('/wishlist-toggle', methods=['POST'])
def wishlist_toggle():
    data = request.get_json()
    title = data.get('title')
    action = data.get('action')
    user_id = session.get('user_id')

    if not user_id:
        return jsonify({'success': False, 'message': 'User not logged in'}), 401

    if action == 'add':
        wishlist_item = WishlistItem(product_name=title, user_id=user_id)
        db.session.add(wishlist_item)
    else:
        WishlistItem.query.filter_by(user_id=user_id, product_name=title).delete()

    db.session.commit()
    return jsonify({'success': True})

@app.route('/rate-product', methods=['POST'])
def rate_product():
    data = request.get_json()
    product_title = data.get('productTitle')
    rating = data.get('rating')
    user_id = session.get('user_id')

    if not user_id:
        return jsonify({'success': False, 'message': 'User not logged in'}), 401

    existing_rating = ProductRating.query.filter_by(user_id=user_id, product_name=product_title).first()
    if existing_rating:
        existing_rating.rating = rating
    else:
        new_rating = ProductRating(product_name=product_title, rating=rating, user_id=user_id)
        db.session.add(new_rating)

    db.session.commit()
    return jsonify({'success': True})

@app.route('/book-appointment', methods=['POST'])
def book_appointment():
    data = request.get_json()
    doctor_name = data.get('doctorName')
    date = data.get('date')
    user_id = session.get('user_id')

    if not user_id:
        return jsonify({'success': False, 'message': 'User not logged in'}), 401

    # Check if appointment already exists
    existing_appointment = Appointment.query.filter_by(user_id=user_id, doctor_name=doctor_name, date=date).first()
    if existing_appointment:
        return jsonify({'success': False, 'message': f'You already have an appointment with Dr. {doctor_name}'}), 400

    # Create new appointment
    new_appointment = Appointment(doctor_name=doctor_name, date=date, user_id=user_id)
    db.session.add(new_appointment)
    db.session.commit()

    return jsonify({'success': True, 'message': 'Appointment booked successfully'})

@app.route('/get-profile-info')
def get_profile_info():
    user_id = session.get('user_id')
    if not user_id:
        return jsonify({'username': None, 'email': None})

    user = User.query.get(user_id)
    return jsonify({'username': user.username, 'email': user.email})

@app.route('/get-appointment')
def get_appointment():
    user_id = session.get('user_id')
    if not user_id:
        return jsonify({'appointment': None})

    appointment = Appointment.query.filter_by(user_id=user_id).first()

    if appointment:
        return jsonify({
            'appointment': {
                'doctor_name': appointment.doctor_name,
                'date': appointment.date
            }
        })
    else:
        return jsonify({'appointment': None})

@app.route('/upload-profile-image', methods=['POST'])
def upload_profile_image():
    data = request.get_json()
    image_data = data.get('imageData')
    user_id = session.get('user_id')

    if not user_id:
        return jsonify({'success': False, 'message': 'User not logged in'}), 401

    user = User.query.get(user_id)
    user.profile_image = image_data
    db.session.commit()

    return jsonify({'success': True, 'message': 'Profile image saved'})

@app.route('/get-profile-image')
def get_profile_image():
    user_id = session.get('user_id')
    if not user_id:
        return jsonify({'profileImage': None})

    user = User.query.get(user_id)
    return jsonify({'profileImage': user.profile_image})


# Admin dashboard route
@app.route('/admin')
@login_required
def admin_dashboard():
    if not current_user.is_admin:
        abort(403)

    total_users = User.query.count()
    total_products = Product.query.count()
    form = AddProductForm()

    return render_template('admin-dashboard.html',
                           total_users=total_users,
                           total_products=total_products,
                           form=form)


@app.route('/logout')
def logout():
    logout_user()
    session.clear()
    return redirect(url_for('login'))
# Update your login API to identify admins
@app.route('/api/admin/login', methods=['POST'])
def admin_login():
    data = request.get_json()
    email = data.get('email')
    password = data.get('password')
    user = User.query.filter_by(email=email).first()

    if user and user.check_password(password):
        if user.is_admin:
            login_user(user)
            session['user_id'] = user.id
            return jsonify({'success': True, 'is_admin': True})
        else:
            return jsonify({'success': False, 'message': 'Not an admin'}), 403
    return jsonify({'success': False, 'message': 'Invalid credentials'}), 401


@app.route('/admin/add-product', methods=['POST'])
@login_required
def add_product():
    if not current_user.is_admin:
        abort(403)

    form = AddProductForm()
    if form.validate_on_submit():
        product = Product(
            name=form.name.data,
            description=form.description.data,
            price=form.price.data,
            image_url=form.image_url.data,
            category=form.category.data
        )
        db.session.add(product)
        db.session.commit()
        return redirect(url_for('admin_dashboard'))

    # If form fails, show errors on same page
    total_users = User.query.count()
    total_products = Product.query.count()
    return render_template('admin-dashboard.html',
                           total_users=total_users,
                           total_products=total_products,
                           form=form)

@app.route('/api/products')
def get_products():
    category = request.args.get('category')
    if category not in ['skin', 'hair', 'makeup']:
        return jsonify({'error': 'Invalid category'}), 400

    products = Product.query.filter_by(category=category).all()
    product_data = [
        {
            'name': p.name,
            'description': p.description,
            'price': p.price,
            'image': p.image_url
        } for p in products
    ]
    return jsonify(product_data)


if __name__ == "__main__":
    with app.app_context():
        db.create_all()
    app.run(debug=True)
