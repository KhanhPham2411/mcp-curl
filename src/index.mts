#!/usr/bin/env node

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import fetch from "node-fetch";

interface CurlRequest {
  url: string;
  method?: "GET" | "POST" | "PUT" | "DELETE" | "PATCH" | "HEAD" | "OPTIONS";
  headers?: Record<string, string>;
  body?: string | object;
  timeout?: number;
  followRedirects?: boolean;
  includeHeaders?: boolean;
}

interface CurlResponse {
  status: number;
  statusText: string;
  headers: Record<string, string>;
  body: string;
  url: string;
  size: number;
  time: number;
}

const server = new Server(
  {
    name: "mcp-curl-atom",
    version: "1.0.0",
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: "curl_request",
        description: "Make HTTP requests using curl-like functionality. Supports GET, POST, PUT, DELETE, PATCH, HEAD, and OPTIONS methods with headers, authentication, and request bodies.",
        inputSchema: {
          type: "object",
          properties: {
            url: {
              type: "string",
              description: "The URL to make the request to",
            },
            method: {
              type: "string",
              enum: ["GET", "POST", "PUT", "DELETE", "PATCH", "HEAD", "OPTIONS"],
              description: "HTTP method to use (default: GET)",
              default: "GET",
            },
            headers: {
              type: "object",
              description: "HTTP headers to include in the request",
              additionalProperties: { type: "string" },
            },
            body: {
              type: "string",
              description: "Request body (for POST, PUT, PATCH requests). Can be JSON string, form data, or plain text.",
            },
            timeout: {
              type: "number",
              description: "Request timeout in milliseconds (default: 30000)",
              default: 30000,
            },
            followRedirects: {
              type: "boolean",
              description: "Whether to follow redirects (default: true)",
              default: true,
            },
            includeHeaders: {
              type: "boolean",
              description: "Whether to include response headers in the output (default: true)",
              default: true,
            },
          },
          required: ["url"],
        },
      },
      {
        name: "curl_get",
        description: "Make a GET request - simplified version of curl_request for GET requests only",
        inputSchema: {
          type: "object",
          properties: {
            url: {
              type: "string",
              description: "The URL to make the GET request to",
            },
            headers: {
              type: "object",
              description: "HTTP headers to include in the request",
              additionalProperties: { type: "string" },
            },
            timeout: {
              type: "number",
              description: "Request timeout in milliseconds (default: 30000)",
              default: 30000,
            },
          },
          required: ["url"],
        },
      },
      {
        name: "curl_post",
        description: "Make a POST request with JSON body - simplified version for POST requests",
        inputSchema: {
          type: "object",
          properties: {
            url: {
              type: "string",
              description: "The URL to make the POST request to",
            },
            body: {
              type: "object",
              description: "JSON object to send as request body",
            },
            headers: {
              type: "object",
              description: "HTTP headers to include in the request",
              additionalProperties: { type: "string" },
            },
            timeout: {
              type: "number",
              description: "Request timeout in milliseconds (default: 30000)",
              default: 30000,
            },
          },
          required: ["url", "body"],
        },
      },
      {
        name: "curl_download",
        description: "Download a file from a URL and return the content",
        inputSchema: {
          type: "object",
          properties: {
            url: {
              type: "string",
              description: "The URL to download from",
            },
            headers: {
              type: "object",
              description: "HTTP headers to include in the request",
              additionalProperties: { type: "string" },
            },
            timeout: {
              type: "number",
              description: "Request timeout in milliseconds (default: 60000)",
              default: 60000,
            },
          },
          required: ["url"],
        },
      },
    ],
  };
});

async function handleCurlRequest(args: CurlRequest) {
  const startTime = Date.now();
  const {
    url,
    method = "GET",
    headers = {},
    body,
    timeout = 30000,
    followRedirects = true,
    includeHeaders = true,
  } = args;

  // Prepare fetch options
  const fetchOptions: any = {
    method,
    headers: {
      "User-Agent": "mcp-curl-atom/1.0.0",
      ...headers,
    },
    timeout,
    redirect: followRedirects ? "follow" : "manual",
  };

  // Add body for methods that support it
  if (body && ["POST", "PUT", "PATCH"].includes(method)) {
    if (typeof body === "string") {
      fetchOptions.body = body;
    } else {
      fetchOptions.body = JSON.stringify(body);
      if (!headers["Content-Type"]) {
        fetchOptions.headers["Content-Type"] = "application/json";
      }
    }
  }

  try {
    const response = await fetch(url, fetchOptions);
    const responseBody = await response.text();
    const endTime = Date.now();

    const result: CurlResponse = {
      status: response.status,
      statusText: response.statusText,
      headers: Object.fromEntries(response.headers.entries()),
      body: responseBody,
      url: response.url,
      size: responseBody.length,
      time: endTime - startTime,
    };

    let output = `HTTP ${result.status} ${result.statusText}\n`;
    output += `URL: ${result.url}\n`;
    output += `Time: ${result.time}ms\n`;
    output += `Size: ${result.size} bytes\n\n`;

    if (includeHeaders) {
      output += "Response Headers:\n";
      Object.entries(result.headers).forEach(([key, value]) => {
        output += `${key}: ${value}\n`;
      });
      output += "\n";
    }

    output += "Response Body:\n";
    output += result.body;

    return {
      content: [
        {
          type: "text",
          text: output,
        },
      ],
    };
  } catch (error) {
    throw new Error(`Request failed: ${error instanceof Error ? error.message : String(error)}`);
  }
}

async function handleCurlGet(args: { url: string; headers?: Record<string, string>; timeout?: number }) {
  return handleCurlRequest({
    url: args.url,
    method: "GET",
    headers: args.headers,
    timeout: args.timeout,
  });
}

async function handleCurlPost(args: { url: string; body: object; headers?: Record<string, string>; timeout?: number }) {
  return handleCurlRequest({
    url: args.url,
    method: "POST",
    body: args.body,
    headers: {
      "Content-Type": "application/json",
      ...args.headers,
    },
    timeout: args.timeout,
  });
}

async function handleCurlDownload(args: { url: string; headers?: Record<string, string>; timeout?: number }) {
  const result = await handleCurlRequest({
    url: args.url,
    method: "GET",
    headers: args.headers,
    timeout: args.timeout || 60000,
  });

  // For downloads, we might want to show just the content or provide additional info
  return result;
}

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  try {
    switch (name) {
      case "curl_request":
        return await handleCurlRequest(args as unknown as CurlRequest);
      case "curl_get":
        return await handleCurlGet(args as unknown as { url: string; headers?: Record<string, string>; timeout?: number });
      case "curl_post":
        return await handleCurlPost(args as unknown as { url: string; body: object; headers?: Record<string, string>; timeout?: number });
      case "curl_download":
        return await handleCurlDownload(args as unknown as { url: string; headers?: Record<string, string>; timeout?: number });
      default:
        throw new Error(`Unknown tool: ${name}`);
    }
  } catch (error) {
    return {
      content: [
        {
          type: "text",
          text: `Error: ${error instanceof Error ? error.message : String(error)}`,
        },
      ],
      isError: true,
    };
  }
});

async function runServer() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("MCP Curl server running on stdio");
}

runServer().catch(console.error);