#!/usr/bin/env python3
"""
Simple HTTP server to serve the chat app and handle CORS issues
Run this script to start the local server
"""

import http.server
import socketserver
import json
import urllib.request
import urllib.parse
from urllib.error import URLError, HTTPError

class CORSRequestHandler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        # Add CORS headers
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        super().end_headers()

    def do_OPTIONS(self):
        # Handle preflight requests
        self.send_response(200)
        self.end_headers()

    def do_POST(self):
        if self.path == '/api/chat':
            self.handle_ollama_proxy()
        else:
            self.send_error(404, "Not Found")

    def handle_ollama_proxy(self):
        try:
            # Read the request body
            content_length = int(self.headers['Content-Length'])
            post_data = self.rfile.read(content_length)
            
            # Forward the request to Ollama
            ollama_url = 'http://localhost:11434/api/chat'
            
            # Create the request to Ollama
            req = urllib.request.Request(
                ollama_url,
                data=post_data,
                headers={
                    'Content-Type': 'application/json',
                    'Content-Length': str(len(post_data))
                },
                method='POST'
            )
            
            # Send request to Ollama
            with urllib.request.urlopen(req) as response:
                ollama_data = response.read()
                
                # Send response back to client
                self.send_response(200)
                self.send_header('Content-Type', 'application/json')
                self.end_headers()
                self.wfile.write(ollama_data)
                
        except HTTPError as e:
            self.send_response(e.code)
            self.send_header('Content-Type', 'application/json')
            self.end_headers()
            error_response = json.dumps({
                'error': f'Ollama API error: {e.code} {e.reason}'
            })
            self.wfile.write(error_response.encode())
            
        except URLError as e:
            self.send_response(503)
            self.send_header('Content-Type', 'application/json')
            self.end_headers()
            error_response = json.dumps({
                'error': f'Cannot connect to Ollama: {str(e.reason)}'
            })
            self.wfile.write(error_response.encode())
            
        except Exception as e:
            self.send_response(500)
            self.send_header('Content-Type', 'application/json')
            self.end_headers()
            error_response = json.dumps({
                'error': f'Server error: {str(e)}'
            })
            self.wfile.write(error_response.encode())

def run_server(port=8000):
    """Start the HTTP server"""
    with socketserver.TCPServer(("", port), CORSRequestHandler) as httpd:
        print(f"🚀 Server running at http://localhost:{port}")
        print(f"📱 Open your browser and go to: http://localhost:{port}")
        print("🛑 Press Ctrl+C to stop the server")
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\n👋 Server stopped")

if __name__ == "__main__":
    run_server()
