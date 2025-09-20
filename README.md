# MCP Curl Server

A Model Context Protocol (MCP) server that provides HTTP request functionality similar to curl. This server allows AI models to make HTTP requests with full curl-like capabilities including headers, authentication, different HTTP methods, and response handling.

## Features

- **Full HTTP Support**: GET, POST, PUT, DELETE, PATCH, HEAD, and OPTIONS methods
- **Header Management**: Custom headers and authentication support
- **Request Bodies**: JSON, form data, and plain text support
- **Response Details**: Status codes, headers, timing, and size information
- **Redirect Handling**: Configurable redirect following
- **Timeout Control**: Customizable request timeouts
- **File Downloads**: Dedicated tool for downloading files
- **Error Handling**: Comprehensive error reporting

## Installation

```bash
npm install @atom8n/mcp-curl
```

## MCP Configuration

Add the following configuration to your MCP client:

```json
{
  "mcp-curl": {
    "command": "npx",
    "args": [
      "@atom8n/mcp-curl"
    ]
  }
}
```

## Available Tools

### 1. curl_request
Make HTTP requests using curl-like functionality with full control over all parameters.

**Parameters:**
- `url` (required): The URL to make the request to
- `method` (optional): HTTP method - GET, POST, PUT, DELETE, PATCH, HEAD, OPTIONS (default: GET)
- `headers` (optional): HTTP headers as key-value pairs
- `body` (optional): Request body for POST, PUT, PATCH requests (string or object)
- `timeout` (optional): Request timeout in milliseconds (default: 30000)
- `followRedirects` (optional): Whether to follow redirects (default: true)
- `includeHeaders` (optional): Whether to include response headers in output (default: true)

### 2. curl_get
Simplified GET request tool for basic HTTP GET operations.

**Parameters:**
- `url` (required): The URL to make the GET request to
- `headers` (optional): HTTP headers as key-value pairs
- `timeout` (optional): Request timeout in milliseconds (default: 30000)

### 3. curl_post
POST request tool with automatic JSON body handling.

**Parameters:**
- `url` (required): The URL to make the POST request to
- `body` (required): JSON object to send as request body
- `headers` (optional): HTTP headers as key-value pairs
- `timeout` (optional): Request timeout in milliseconds (default: 30000)

### 4. curl_download
Download files from URLs with extended timeout for large files.

**Parameters:**
- `url` (required): The URL to download from
- `headers` (optional): HTTP headers as key-value pairs
- `timeout` (optional): Request timeout in milliseconds (default: 60000)

## Usage Examples

### Basic GET Request
```json
{
  "tool": "curl_get",
  "parameters": {
    "url": "https://api.example.com/data"
  }
}
```

### POST Request with JSON Body
```json
{
  "tool": "curl_post",
  "parameters": {
    "url": "https://api.example.com/users",
    "body": {
      "name": "John Doe",
      "email": "john@example.com"
    },
    "headers": {
      "Authorization": "Bearer your-token-here"
    }
  }
}
```

### Full-Featured Request
```json
{
  "tool": "curl_request",
  "parameters": {
    "url": "https://api.example.com/upload",
    "method": "PUT",
    "headers": {
      "Content-Type": "application/json",
      "Authorization": "Bearer your-token-here"
    },
    "body": {
      "file": "data.json",
      "content": "file content here"
    },
    "timeout": 60000,
    "followRedirects": true
  }
}
```

### File Download
```json
{
  "tool": "curl_download",
  "parameters": {
    "url": "https://example.com/large-file.zip",
    "timeout": 120000
  }
}
```

## Response Format

All tools return responses in the following format:

```
HTTP 200 OK
URL: https://api.example.com/data
Time: 245ms
Size: 1024 bytes

Response Headers:
content-type: application/json
content-length: 1024
server: nginx/1.18.0

Response Body:
{"status": "success", "data": "..."}
```

## Development

### Prerequisites
- Node.js 18+
- TypeScript 5.6+
- npm

### Setup
```bash
# Clone the repository
git clone <repository-url>
cd mcp-curl

# Install dependencies
npm install

# Build the project
npm run prepare
```

### Project Structure
```
├── src/
│   └── index.mts          # Main TypeScript source
├── lib/
│   ├── index.mjs          # Compiled JavaScript
│   ├── index.mjs.map      # Source map
│   └── index.d.mts        # TypeScript declarations
├── package.json           # Package configuration
├── tsconfig.json          # TypeScript configuration
└── eslint.config.mjs      # ESLint configuration
```

### Build Process
The project uses TypeScript with the following build configuration:
- **Target**: ES2015
- **Module**: CommonJS
- **Output**: `lib/` directory
- **Source Maps**: Enabled
- **Declarations**: Generated

### Scripts
- `prepare`: Compiles TypeScript and makes the binary executable

## Dependencies

### Runtime Dependencies
- `@modelcontextprotocol/sdk`: MCP server framework
- `node-fetch`: HTTP client library
- `rimraf`: File system utilities
- `spawn-rx`: Process spawning utilities

### Development Dependencies
- `@types/node`: Node.js type definitions
- `@types/node-fetch`: node-fetch type definitions
- `shx`: Shell utilities for cross-platform compatibility
- `ts-node`: TypeScript execution
- `typescript`: TypeScript compiler

## License

MIT License - see [COPYING](COPYING) file for details.

## Contributing

Please read [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) for our code of conduct and contribution guidelines.

## Version

Current version: 1.0.0

## Support

For issues and feature requests, please use the project's issue tracker.
