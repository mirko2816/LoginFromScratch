// PRUEBAS DE MANEJO DE CADENAS
// ----------------------------------------------------------
// const { text } = require("node:stream/consumers")

// let texto = 'usuario=dgdsafa&contrase%C3%B1a=sd%C3%B1l%C3%B1'
// console.log(texto.indexOf('usuario'))
// console.log(texto.indexOf('&'))
// console.log(texto.substring(texto.indexOf('usuario') + 8, texto.indexOf('&')))
// console.log(texto.substring(texto.indexOf('=', 10) + 1, texto.length))
// ----------------------------------------------------------

// PRUEBAS PARA CONECTAR A LA BASE DE DATOS
// ----------------------------------------------------------
import { open } from "sqlite";
import sqlite3 from "sqlite3"; // asincrono 

// abre la base de datos con el motor de sqlite
const db = await open({
  filename: "./prueba.db",
  driver: sqlite3.Database,
});

// para insertar datos en en la db
let idUsuario = 1
let nombre = "mirco"
let telefono = 973688119
let username = "admin"
let contraseña = "admin"
let query = "insert into usuarios (idUsuario, nombre, telefono, username, contraseña) values (?, ?, ?, ?, ?)"
// const {lastID, changes} = await db.run(query, [idUsuario, nombre, telefono, username, contraseña])
// console.log({lastID, changes})

// para mostrar datos
// let usuarios = await db.all("select * from usuarios")
// console.log(usuarios)

// buscar datos en la db
// crea la consulta
let queryEncontrarUsuario = 
`
select *
from usuarios U
where username = ?
`
let usuario = "bot"

// realiza la consulta
const dbResponse = await db.get(queryEncontrarUsuario, [usuario])
console.log(dbResponse)

// compara credenciales
// if (dbResponse.username = "bot") {
//   console.log("usuario encontrado")
// } else
//   console.log("usuario no encontrado")
if (dbResponse != undefined) {
  if (dbResponse.username == "bot" && dbResponse.contraseña == "bot") {
    console.log("usuario encontrado")
  }
} else {
  console.log("usuario no encontrado")
}

let responseAllUsers = await db.all("select * from usuarios")
console.log(responseAllUsers)

// ----------------------------------------------------------