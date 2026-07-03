// const http = require('http');
// const fs = require('fs');
import http from "http";
import fs from "fs";
import { open } from "sqlite";
import sqlite3 from "sqlite3";

const hostname = '127.0.0.1'
const port = 3000

// Funciones para cargar HTML y TEXTO PLANO al response
// ----------------------------------------------------
function enviarHTML(response, HTMLarchive) {
    fs.readFile(HTMLarchive, (err, data) => // async, por eso implementamos la funcion de callbak
    {
        if(err) {
            console.log(`error al cargar ${HTMLarchive}`)
        }
        else {
            response.statusCode = 200
            response.setHeader('Content-type', 'text/html')
            response.end(data)
        }
    })
}

function enviarTexto(response, texto) {
    response.statusCode = 200
    response.setHeader('Content-type', 'text/plain')
    response.end(texto)
}
// ----------------------------------------------------


// Funciones para validacion
// ----------------------------------------------------
// Esta funcion ABRE la base de datos y consulta el usuario y la contraseña
async function validarCredencial(usuario, contra) {
    // abre la conexion a la base de datos
    const db = await open({
        filename: "./prueba.db",
        driver: sqlite3.Database,
    });

    // crea la consulta
    let query = `
    select username
    from usuarios
    where username = ? and contraseña = ?
    `

    // realiza la consulta
    const dbResponse = await db.get(query, [usuario, contra])
    console.log(`La consulta al server devolvio: ${dbResponse}`)
    if (dbResponse == undefined) {
        return false
    } else {
        return true
    }
}

function recuperarCredenciales(body){
    let usuario = body.substring(body.indexOf('usuario') + 8, body.indexOf('&'))
    let contra = body.substring(body.indexOf('=', 10) + 1, body.length)
    console.log(`usuario: ${usuario}`)
    console.log(`contraseña: ${contra}`)
    return {
        usuario,
        contra
    }
}
// ----------------------------------------------------

const server = http.createServer((req, res) => {
    
    if(req.url=='/' && req.method == 'GET')
    {
        enviarTexto(res, 'texto cargadito desde la funcion enviarTexto() asdfasdfas (claro es el landin page)')
    }

    else if(req.url=='/login' && req.method == 'GET')
    {
        console.log('algun individuo (tu) esta intentando ingresar al login')
        enviarHTML(res, 'login.html')
    }

    else if(req.url=='/login' && req.method == 'POST')
    {
        res.statusCode = 200
        let body = ''
        req.on('data', (chunk) => {
            req.setEncoding('UTF-8')
            console.log('llego nuevo chunk, adjuntando al body...')
            body += chunk
        })

        req.on('end', async () => {
            const credenciales = recuperarCredenciales(body)
            
            if (await validarCredencial(credenciales.usuario, credenciales.contra)) {
                enviarHTML(res, 'index.html')
            } else {
                enviarTexto(res, 'credenciales incorrectas pa')
            }
        })
        // ------------------------------------------------------------
    }

    else {
        res.statusCode = 404
        res.setHeader('Content-type', 'text/plain')
        res.end('que andas buscando eh?')
    }
})

server.listen(port, hostname, () => {
    console.log(`Server corriendo en http://${hostname}:${port}/`)
});