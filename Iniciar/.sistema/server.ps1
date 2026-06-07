# Servidor Web Portable para Windows - Pupensios Post
$port = 3000
$root = [System.IO.Path]::GetFullPath((Join-Path $PSScriptRoot "..\out"))

# Validar que exista la carpeta de compilación
if (-not (Test-Path $root)) {
    [System.Windows.Forms.MessageBox]::Show("No se encontró la carpeta 'out'. Asegúrate de compilar el proyecto.", "Error - Pupensios Post")
    exit
}

$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add("http://localhost:$port/")

try {
    $listener.Start()
} catch {
    # Si el puerto ya está ocupado, simplemente abrimos el navegador
    Start-Process "http://localhost:$port/"
    exit
}

# Abrir el navegador en el puerto local
Start-Process "http://localhost:$port/"

while ($listener.IsListening) {
    try {
        $context = $listener.GetContext()
        $request = $context.Request
        $response = $context.Response
        
        $url = $request.Url.LocalPath
        if ($url -eq "/") { $url = "/index.html" }
        
        $file = Join-Path $root $url
        if (Test-Path $file -PathType Leaf) {
            $bytes = [System.IO.File]::ReadAllBytes($file)
            
            # Tipos de contenido Mime
            $ext = [System.IO.Path]::GetExtension($file).ToLower()
            $contentType = "application/octet-stream"
            if ($ext -eq ".html") { $contentType = "text/html; charset=utf-8" }
            elseif ($ext -eq ".css") { $contentType = "text/css" }
            elseif ($ext -eq ".js") { $contentType = "application/javascript" }
            elseif ($ext -eq ".png") { $contentType = "image/png" }
            elseif ($ext -eq ".svg") { $contentType = "image/svg+xml" }
            elseif ($ext -eq ".jpg" -or $ext -eq ".jpeg") { $contentType = "image/jpeg" }
            
            $response.ContentType = $contentType
            $response.ContentLength64 = $bytes.Length
            $response.OutputStream.Write($bytes, 0, $bytes.Length)
        } else {
            $response.StatusCode = 404
        }
        $response.OutputStream.Close()
    } catch {
        # Ignorar errores de conexión cerrada por el cliente
    }
}
