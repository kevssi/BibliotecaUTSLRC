import hashlib

mensaje1 = input("Ingrese el primer mensaje: ")

hash1 = hashlib.sha256(mensaje1.encode()).hexdigest()

print("Hash generado:", hash1)

mensaje2 = input("vuelve a escribir el mismo mensaje: ")
hash2 = hashlib.sha256(mensaje2.encode()).hexdigest()

if hash1 == hash2:
    print("El mensaje no fue modificado.")
else:
    print("El mensaje fue modificado.")