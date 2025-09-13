# Chat App con Ollama

Una aplicación de chat simple que se conecta con la API de Ollama usando el modelo Gemma 3:1b.

## Características

- 💬 Interfaz de chat moderna y responsiva
- 🤖 Integración con Ollama API
- ⚡ Respuestas en tiempo real
- 🎨 Diseño atractivo con gradientes
- 📱 Compatible con dispositivos móviles
- ⏳ Indicadores de carga
- 🛡️ Manejo de errores

## Requisitos

1. **Ollama instalado y ejecutándose**

   - Descarga Ollama desde: https://ollama.ai/
   - Instala el modelo: `ollama pull gemma3:1b`

2. **Python 3** (para el servidor local)
   - Python 3.6+ instalado en tu sistema
   - El servidor maneja automáticamente los problemas de CORS

## Uso

1. **Inicia Ollama**:

   ```bash
   ollama serve
   ```

2. **Instala el modelo** (si no lo tienes):

   ```bash
   ollama pull gemma3:1b
   ```

3. **Inicia el servidor local**:

   ```bash
   python server.py
   ```

4. **Abre tu navegador** y ve a: `http://localhost:8000`

5. **¡Empieza a chatear!** Escribe tu mensaje y presiona Enter

## Estructura del Proyecto

```
├── index.html      # Estructura HTML del chat
├── style.css       # Estilos CSS modernos
├── script.js       # Lógica JavaScript y API calls
├── server.py       # Servidor Python con proxy CORS
└── README.md       # Este archivo
```

## API Endpoint

La aplicación usa un proxy local que se conecta a:

```
POST http://localhost:11434/api/chat (via proxy)
```

Con el siguiente formato:

```json
{
  "model": "gemma3:1b",
  "messages": [
    {
      "role": "user",
      "content": "Tu mensaje aquí"
    }
  ],
  "stream": false
}
```

## Solución de Problemas

- **Error de conexión**: Verifica que Ollama esté ejecutándose (`ollama serve`)
- **Modelo no encontrado**: Ejecuta `ollama pull gemma3:1b`
- **CORS errors**: Usa el servidor Python (`python server.py`) en lugar de abrir el archivo directamente
- **Puerto ocupado**: Si el puerto 8000 está ocupado, modifica el puerto en `server.py`
- **Python no encontrado**: Asegúrate de tener Python 3.6+ instalado
