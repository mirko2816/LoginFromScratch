const http = require('http');
const fs = require('fs')

const hostname = '127.0.0.1'
const port = 3000

// Funciones para cargar HTML y TEXTO PLANO al response
function enviarHTML(res, HTMLarchive) {
    fs.readFile(HTMLarchive, (err, data) => 
    {
        if(err) {
            console.log(`error al cargar ${HTMLarchive}`)
        }
        else {
            res.statusCode = 200
            res.setHeader('Content-type', 'text/html')
            res.end(data)
        }
    })
}

function enviarTexto(res, texto) {
    res.statusCode = 200
    res.setHeader('Content-type', 'text/plain')
    res.end(texto)
}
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
        res.setHeader('Content-type', 'text/plain')
        res.end('toi procesando el login... XD  ')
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