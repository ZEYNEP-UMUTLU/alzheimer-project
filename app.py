import os
from flask import Flask, render_template, request, redirect, url_for, flash, session, jsonify
from werkzeug.security import generate_password_hash, check_password_hash
from datetime import datetime
from models import db, User

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

app = Flask(__name__, static_folder='static', template_folder='templates')
app.config['SECRET_KEY'] = os.environ.get('SECRET_KEY', 'dev-secret-key-change-this')
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///' + os.path.join(BASE_DIR, 'alzheimer.db')
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

# models.py içinde tanımlı db'yi uygulamaya bağla
db.init_app(app)

# Flask 3.x ile before_first_request kaldırıldığı için bu şekilde tablo oluşturuyoruz
with app.app_context():
    db.create_all()

# Basit oturum kontrolü
def login_required(f):
    from functools import wraps
    @wraps(f)
    def decorated(*args, **kwargs):
        if 'user_id' not in session:
            return redirect(url_for('login'))
        return f(*args, **kwargs)
    return decorated

@app.route('/')
def home():
    if 'user_id' in session:
        return redirect(url_for('index'))
    return redirect(url_for('login'))

@app.route('/register', methods=['GET','POST'])
def register():
    if request.method == 'POST':
        username = (request.form.get('username') or '').strip()
        password = request.form.get('password')
        if not username or not password:
            flash('Kullanıcı adı ve şifre gerekli.', 'danger')
            return redirect(url_for('register'))

        if User.query.filter_by(username=username).first():
            flash('Bu kullanıcı adı zaten kayıtlı.', 'warning')
            return redirect(url_for('register'))

        u = User(
            username=username,
            password_hash=generate_password_hash(password),
            age = int(request.form.get('age')) if request.form.get('age') else None,
            maiden_name = request.form.get('maiden_name') or None,
            spouse_name = request.form.get('spouse_name') or None,
            spouse_age = int(request.form.get('spouse_age')) if request.form.get('spouse_age') else None,
            city = request.form.get('city') or None,
            children_count = int(request.form.get('children_count')) if request.form.get('children_count') else 0,
            children_names = request.form.get('children_names') or None,
            grandchildren_count = int(request.form.get('grandchildren_count')) if request.form.get('grandchildren_count') else 0,
            grandchildren_names = request.form.get('grandchildren_names') or None
        )
        db.session.add(u)
        db.session.commit()
        flash('Kayıt başarılı. Giriş yapabilirsiniz.', 'success')
        return redirect(url_for('login'))

    return render_template('register.html')

@app.route('/login', methods=['GET','POST'])
def login():
    if request.method == 'POST':
        username = (request.form.get('username') or '').strip()
        password = request.form.get('password')
        user = User.query.filter_by(username=username).first()
        if not user or not check_password_hash(user.password_hash, password):
            flash('Kullanıcı adı veya şifre yanlış.', 'danger')
            return redirect(url_for('login'))
        session['user_id'] = user.id
        flash('Giriş başarılı.', 'success')
        return redirect(url_for('index'))
    return render_template('login.html')

@app.route('/logout')
def logout():
    session.clear()
    flash('Çıkış yapıldı.', 'info')
    return redirect(url_for('login'))

@app.route('/index')
@login_required
def index():
    user = User.query.get(session['user_id'])
    games = [
        {'name':'Memory Match','path':url_for('games','name','memory') if False else '/games/memory', 'path_simple':'/games/memory'},
        {'name':'Simon Color','path_simple':'/games/simon'},
        {'name':'Sequence Recall','path_simple':'/games/sequence'}
    ]
    return render_template('index.html', user=user, games=games)

@app.route('/games/<name>')
@login_required
def games(name):
    if name not in ['memory','simon','sequence']:
        return "Oyun bulunamadı", 404
    return render_template(f'games/{name}.html')

@app.route('/test')
@login_required
def test():
    user = User.query.get(session['user_id'])
    return render_template('test.html', user=user)

@app.route('/submit_test', methods=['POST'])
@login_required
def submit_test():
    data = request.get_json() or {}
    score = data.get('score', 0)
    try:
        score_val = float(score)
    except (ValueError, TypeError):
        score_val = 0.0
    user = User.query.get(session['user_id'])
    user.last_score = score_val
    user.last_score_date = datetime.utcnow()
    db.session.commit()
    return jsonify({'status':'ok','score':score_val})

@app.route('/api/profile')
@login_required
def api_profile():
    user = User.query.get(session['user_id'])
    return jsonify({
        'username': user.username,
        'age': user.age,
        'maiden_name': user.maiden_name,
        'spouse_name': user.spouse_name,
        'spouse_age': user.spouse_age,
        'city': user.city,
        'children': user.children_list(),
        'grandchildren': user.grandchildren_list(),
        'last_score': user.last_score
    })

@app.route('/api/todos', methods=['GET','POST','DELETE'])
@login_required
def api_todos():
    # Şimdilik frontend localStorage kullanıyor; istersen DB modeli ekleyebiliriz.
    return jsonify({'status':'ok','message':'Todo endpoint placeholder — frontend localStorage kullanıyor.'})

if __name__ == '__main__':
    # debug modunda çalıştır; kendi ortamında production'a alırken False yap
    app.run(debug=True)
