from flask import Flask, request, render_template, redirect, url_for, session, jsonify
import os

app = Flask(__name__)
app.secret_key = "mi_clave_secreta_123"

# ── Usuarios ──────────────────────────────────────────
USUARIOS_LIST = [
    {"id": 1, "usuario": "odin", "nombre": "Odin", "password": "1234", "rol": "admin", "email": "odin@bodegajuly.com"},
]

def _usuarios_dict():
    return {u["usuario"]: u for u in USUARIOS_LIST}

_next_uid = 2
def _next_uid_fn():
    global _next_uid
    uid = _next_uid; _next_uid += 1; return uid

# ── Productos ─────────────────────────────────────────
PRODUCTOS = [
    {"id": 1, "nombre": "Gaseosas",   "precio": 7.50, "categoria": "bebidas",   "imagen": "Gaseosa.jpg",    "stock": 20},
    {"id": 2, "nombre": "Papas Lays", "precio": 4.50, "categoria": "snacks",    "imagen": "Snacks.jpg",     "stock": 35},
    {"id": 3, "nombre": "Abarrotes",  "precio": 4.20, "categoria": "alimentos", "imagen": "Abarrotes.jpeg", "stock": 0},
]
_next_id = 4
def _next_id_fn():
    global _next_id
    nid = _next_id; _next_id += 1; return nid

# ── Pedidos ───────────────────────────────────────────
PEDIDOS = []
_next_ped = 1
def _next_ped_fn():
    global _next_ped
    nid = _next_ped; _next_ped += 1; return nid


# ── Rutas principales ─────────────────────────────────
@app.route("/")
def inicio():
    # pasamos nombre y rol a la plantilla
    nombre = session.get("nombre", "")
    rol    = session.get("rol", "")
    return render_template("index.html", nombre=nombre, rol=rol)

@app.route("/login", methods=["GET", "POST"])
def login():
    # si ya está logueado, vuelve al inicio
    if session.get("logged_in"):
        return redirect(url_for("inicio"))

    mensaje = ""
    if request.method == "POST":
        accion = request.form.get("accion", "login")

        if accion == "registro":
            usuario  = request.form.get("usuario_reg", "").strip()
            password = request.form.get("password_reg", "").strip()
            nombre   = request.form.get("nombre_reg", "").strip() or usuario
            email    = request.form.get("email_reg", "").strip()
            if not usuario or not password:
                mensaje = "Completa todos los campos."
            elif any(u["usuario"] == usuario for u in USUARIOS_LIST):
                mensaje = "Ese usuario ya existe."
            else:
                USUARIOS_LIST.append({
                    "id":       _next_uid_fn(),
                    "usuario":  usuario,
                    "nombre":   nombre,
                    "password": password,
                    "rol":      "cliente",
                    "email":    email,
                })
                # auto-login tras registro
                u = _usuarios_dict()[usuario]
                session["logged_in"] = True
                session["usuario"]   = usuario
                session["nombre"]    = nombre
                session["rol"]       = u["rol"]
                return redirect(url_for("inicio"))

        else:  # login
            usuario  = request.form.get("usuario", "").strip()
            password = request.form.get("password", "").strip()
            ud = _usuarios_dict()
            if usuario in ud and ud[usuario]["password"] == password:
                u = ud[usuario]
                session["logged_in"] = True
                session["usuario"]   = usuario
                session["nombre"]    = u.get("nombre", usuario)
                session["rol"]       = u["rol"]
                # admin va al panel; clientes vuelven al inicio
                if u["rol"] == "admin":
                    return redirect(url_for("admin"))
                return redirect(url_for("inicio"))
            else:
                mensaje = "Usuario o contraseña incorrectos."

    return render_template("login.html", mensaje=mensaje)

@app.route("/logout")
def logout():
    session.clear()
    return redirect(url_for("inicio"))

@app.route("/bienvenida")
def bienvenida():
    return render_template("bienvenida.html")


# ── Admin ─────────────────────────────────────────────
@app.route("/admin")
def admin():
    if not session.get("logged_in") or session.get("rol") != "admin":
        return redirect(url_for("login"))
    return render_template("admin.html", productos=PRODUCTOS)


# ── API Productos ─────────────────────────────────────
@app.route("/api/productos", methods=["GET"])
def api_productos():
    return jsonify(PRODUCTOS)

@app.route("/api/productos", methods=["POST"])
def api_crear():
    if not session.get("logged_in"): return jsonify({"error": "No autorizado"}), 401
    data  = request.get_json()
    nuevo = {"id": _next_id_fn(), "nombre": data.get("nombre","Sin nombre"),
             "precio": float(data.get("precio",0)), "categoria": data.get("categoria","otros"),
             "imagen": data.get("imagen","Gaseosa.jpg"), "stock": int(data.get("stock",0))}
    PRODUCTOS.append(nuevo)
    return jsonify(nuevo), 201

@app.route("/api/productos/<int:pid>", methods=["PUT"])
def api_editar(pid):
    if not session.get("logged_in"): return jsonify({"error": "No autorizado"}), 401
    data = request.get_json()
    for p in PRODUCTOS:
        if p["id"] == pid:
            p.update({"nombre": data.get("nombre",p["nombre"]), "precio": float(data.get("precio",p["precio"])),
                       "categoria": data.get("categoria",p["categoria"]), "imagen": data.get("imagen",p["imagen"]),
                       "stock": int(data.get("stock",p["stock"]))})
            return jsonify(p)
    return jsonify({"error": "No encontrado"}), 404

@app.route("/api/productos/<int:pid>", methods=["DELETE"])
def api_eliminar(pid):
    if not session.get("logged_in"): return jsonify({"error": "No autorizado"}), 401
    global PRODUCTOS
    antes = len(PRODUCTOS)
    PRODUCTOS = [p for p in PRODUCTOS if p["id"] != pid]
    return jsonify({"ok": True}) if len(PRODUCTOS) < antes else (jsonify({"error": "No encontrado"}), 404)


# ── API Usuarios ──────────────────────────────────────
def _usuario_seguro(u):
    return {"id": u["id"], "usuario": u["usuario"], "nombre": u.get("nombre",""),
            "rol": u["rol"], "email": u.get("email","")}

@app.route("/api/usuarios", methods=["GET"])
def api_usuarios():
    if not session.get("logged_in"): return jsonify({"error": "No autorizado"}), 401
    return jsonify([_usuario_seguro(u) for u in USUARIOS_LIST])

@app.route("/api/usuarios", methods=["POST"])
def api_crear_usuario():
    if not session.get("logged_in"): return jsonify({"error": "No autorizado"}), 401
    data    = request.get_json()
    usuario = data.get("usuario","").strip()
    if not usuario: return jsonify({"error": "Usuario requerido"}), 400
    if any(u["usuario"] == usuario for u in USUARIOS_LIST):
        return jsonify({"error": "El usuario ya existe"}), 409
    nuevo = {"id": _next_uid_fn(), "usuario": usuario, "nombre": data.get("nombre", usuario),
             "password": data.get("password","1234"), "rol": data.get("rol","cliente"),
             "email": data.get("email","")}
    USUARIOS_LIST.append(nuevo)
    return jsonify(_usuario_seguro(nuevo)), 201

@app.route("/api/usuarios/<int:uid>", methods=["PUT"])
def api_editar_usuario(uid):
    if not session.get("logged_in"): return jsonify({"error": "No autorizado"}), 401
    data = request.get_json()
    for u in USUARIOS_LIST:
        if u["id"] == uid:
            nuevo_user = data.get("usuario", u["usuario"]).strip()
            if any(x["usuario"] == nuevo_user and x["id"] != uid for x in USUARIOS_LIST):
                return jsonify({"error": "Ese nombre de usuario ya existe"}), 409
            u["usuario"] = nuevo_user
            u["nombre"]  = data.get("nombre",  u.get("nombre",""))
            u["email"]   = data.get("email",   u.get("email",""))
            u["rol"]     = data.get("rol",     u["rol"])
            if data.get("password"):
                u["password"] = data["password"]
            return jsonify(_usuario_seguro(u))
    return jsonify({"error": "No encontrado"}), 404

@app.route("/api/usuarios/<int:uid>", methods=["DELETE"])
def api_eliminar_usuario(uid):
    if not session.get("logged_in"): return jsonify({"error": "No autorizado"}), 401
    activo = session.get("usuario")
    target = next((u for u in USUARIOS_LIST if u["id"] == uid), None)
    if not target: return jsonify({"error": "No encontrado"}), 404
    if target["usuario"] == activo:
        return jsonify({"error": "No puedes eliminarte a ti mismo"}), 403
    USUARIOS_LIST.remove(target)
    return jsonify({"ok": True})


# ── API Pedidos ───────────────────────────────────────
@app.route("/api/pedidos", methods=["GET"])
def api_pedidos():
    if not session.get("logged_in"): return jsonify({"error": "No autorizado"}), 401
    return jsonify(PEDIDOS)

@app.route("/api/pedidos", methods=["POST"])
def api_crear_pedido():
    data   = request.get_json()
    pedido = {"id": _next_ped_fn(), "items": data.get("items",[]), "total": data.get("total",0),
              "metodo": data.get("metodo",""), "direccion": data.get("direccion",""), "estado": "pendiente"}
    PEDIDOS.append(pedido)
    return jsonify(pedido), 201

@app.route("/api/pedidos/<int:pid>", methods=["PUT"])
def api_actualizar_pedido(pid):
    if not session.get("logged_in"): return jsonify({"error": "No autorizado"}), 401
    data = request.get_json()
    for p in PEDIDOS:
        if p["id"] == pid:
            p["estado"] = data.get("estado", p["estado"])
            return jsonify(p)
    return jsonify({"error": "No encontrado"}), 404


if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    app.run(host="0.0.0.0", port=port)
