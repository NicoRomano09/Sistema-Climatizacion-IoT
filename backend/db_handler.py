import mysql.connector
from datetime import datetime
from config import DB_CONFIG # Importa configuración de conexión a MySQL

class DBHandler:
    def __init__(self):
        # Conecta a la base de datos usando los datos de DB_CONFIG
        self.db = mysql.connector.connect(**DB_CONFIG)
        self.cursor = self.db.cursor()

    def guardar_lectura(self, nodo, sensor, valores: dict):
        """
        nodo: 'nodo1', 'nodo2', etc.
        sensor: 'temperatura', 'luz', etc.
        valores: diccionario {tipo_valor: valor, ...} ej. {'temp':22.5, 'hum':60}
        """
        sql = "INSERT INTO lecturas (nodo, sensor, tipo_valor, valor, fecha) VALUES (%s, %s, %s, %s, %s)"
        fecha_actual = datetime.now()
        try:
            for tipo_valor, valor in valores.items():
                self.cursor.execute(sql, (nodo, sensor, tipo_valor, valor, fecha_actual))
            self.db.commit()
            print(f"Datos guardados: {nodo} - {sensor} - {valores}")
        except Exception as e:
            print("Error al guardar en DB:", e)

    def cerrar(self):
        # Cierra cursor y conexión a la base de datos
        self.cursor.close()
        self.db.close()