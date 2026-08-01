// const http = require('http');
// const fs = require('fs');
import https from "https";
import fs from "fs";
import constants from "constants";
import { open } from "sqlite";
import sqlite3 from "sqlite3";
import path from 'path'
import { fileURLToPath } from 'url'
import { dirname } from 'path'


const hostname = '127.0.0.1'
const port = 3000

// Configuracion de los certificados HTTPS
// ----------------------------------------------------
const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

const sslOptions = {
    key: fs.readFileSync(path.join(__dirname, '../ssl/key.pem')),
    cert: fs.readFileSync(path.join(__dirname, '../ssl/cert.pem')),
    minVersion: 'TLSv1.2',
    secureOptions:
        constants.SSL_OP_NO_SSLv3 |
        constants.SSL_OP_NO_TLSv1 |
        constants.SSL_OP_NO_TLSv1_1
}
// ----------------------------------------------------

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
        filename: "./database/prueba.db",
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

const server = https.createServer(sslOptions,(req, res) => {
    // Headers de seguridad
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'SAMEORIGIN');
    res.setHeader('X-XSS-Protection', '1; mode=block');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    
    if(req.url=='/' && req.method == 'GET')
    {
        enviarTexto(res, 'texto cargadito desde la funcion enviarTexto() asdfasdfas (claro es el landin page)')
    }

    else if(req.url=='/login' && req.method == 'GET')
    {
        console.log('algun individuo (tu) esta intentando ingresar al login')
        enviarHTML(res, './public/login.html')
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
                enviarHTML(res, './public/index.html')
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

// manejador de errores
server.on('error', (error) => {
  console.error('Server error:', error);
});

server.listen(port, hostname, () => {
    console.log(`Server corriendo en http://${hostname}:${port}/`)
});