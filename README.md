# Chatter

## Instructions to test the chatter client in the browser with sharing code between Node and web

### Starting from a clean slate

First make sure the build directory is clean:

```shell
npm run clean
```

This will remove the generated files in the `build` directory as well as the file `tsconfig.tsbuildinfo` in the project root folder.

Optional info:

You could also do

```shell
rm -rf build
rm tsconfig.tsbuildinfo
```

If the `tsconfig.tsbuildinfo` file is still there, then the TypeScript compiler will think it has nothing to do...

NB: Our build configuration is in the file `tsconfig-build.json`:

```json
{
  "extends": "./tsconfig-base.json",
  "files": [],
  "references": [
    {
      "path": "./tsconfig.json"
    },
    {
      "path": "./src/chatter-app/tsconfig.json"
    }
  ]
}
```

For each of the `path`s there you will get such a `.tsbuildinfo` file. The `.tsbuildinfo` for the second `path` is `build/chatter-app/tsconfig.tsbuildinfo`. So the `rm -rf build` will remove it, but `rm -rf build` will not remove the `tsconfig.tsbuildinfo` in the project root folder; hence why if you go for the `rm -rf build` option you also have to remove that file...

### Building

To build our code we just do

```shell
npm run build
```

This will in fact build two projects:

1. the Node based code:
   - the chat server
   - the terminal chat client
2. the web chatter app

The "build" script is defined as follows in `package.json`:

```json
"scripts": {
    "build": "tsc --build tsconfig-build.json -v && npm run copy-files && npm run copy-lib",
    "clean": "tsc --build tsconfig-build.json --clean",
    // ... more lines ...
    "copy-files": "copyfiles -u 1 src/**/*.html src/**/*.css build/",
    "copy-lib": "copyfiles -u 1 build/lib/* build/chatter-app/"
  },
```

You should see the following output (we shortened the output here a bit...):

```
> chatter@1.0.0 build
> tsc --build tsconfig-build.json -v && npm run copy-files && npm run copy-lib

[10:46:40 AM] Projects in this build:
    * tsconfig.json
    * src/chatter-app/tsconfig.json
    * tsconfig-build.json

[10:46:40 AM] Project 'tsconfig.json' is out of date because output file 'tsconfig.tsbuildinfo' does not exist

[10:46:40 AM] Building project '/Users/dirknuyens/Dropbox/teaching/p-en-o-cw/2022-2023-chatter/tsconfig.json'...

TSFILE: /Users/dirknuyens/Dropbox/teaching/p-en-o-cw/2022-2023-chatter/build/lib/foo.mjs.map
TSFILE: /Users/dirknuyens/Dropbox/teaching/p-en-o-cw/2022-2023-chatter/build/lib/foo.mjs
TSFILE: /Users/dirknuyens/Dropbox/teaching/p-en-o-cw/2022-2023-chatter/build/lib/foo.d.mts.map
TSFILE: /Users/dirknuyens/Dropbox/teaching/p-en-o-cw/2022-2023-chatter/build/lib/foo.d.mts
TSFILE: /Users/dirknuyens/Dropbox/teaching/p-en-o-cw/2022-2023-chatter/build/chat-client/chat-client.mjs.map
TSFILE: /Users/dirknuyens/Dropbox/teaching/p-en-o-cw/2022-2023-chatter/build/chat-client/chat-client.mjs
TSFILE: /Users/dirknuyens/Dropbox/teaching/p-en-o-cw/2022-2023-chatter/build/chat-client/chat-client.d.mts.map
TSFILE: /Users/dirknuyens/Dropbox/teaching/p-en-o-cw/2022-2023-chatter/build/chat-client/chat-client.d.mts
TSFILE: /Users/dirknuyens/Dropbox/teaching/p-en-o-cw/2022-2023-chatter/build/protocol/proto.mjs.map
... more lines ...
TSFILE: /Users/dirknuyens/Dropbox/teaching/p-en-o-cw/2022-2023-chatter/build/chat-server/chat-server.mjs.map
TSFILE: /Users/dirknuyens/Dropbox/teaching/p-en-o-cw/2022-2023-chatter/build/chat-server/chat-server.mjs
TSFILE: /Users/dirknuyens/Dropbox/teaching/p-en-o-cw/2022-2023-chatter/build/chat-server/chat-server.d.mts.map
TSFILE: /Users/dirknuyens/Dropbox/teaching/p-en-o-cw/2022-2023-chatter/build/chat-server/chat-server.d.mts
TSFILE: /Users/dirknuyens/Dropbox/teaching/p-en-o-cw/2022-2023-chatter/build/chat-server/chat-server-script.mjs.map
TSFILE: /Users/dirknuyens/Dropbox/teaching/p-en-o-cw/2022-2023-chatter/build/chat-server/chat-server-script.mjs
TSFILE: /Users/dirknuyens/Dropbox/teaching/p-en-o-cw/2022-2023-chatter/build/chat-server/chat-server-script.d.mts.map
TSFILE: /Users/dirknuyens/Dropbox/teaching/p-en-o-cw/2022-2023-chatter/build/chat-server/chat-server-script.d.mts
... more lines ...
TSFILE: /Users/dirknuyens/Dropbox/teaching/p-en-o-cw/2022-2023-chatter/tsconfig.tsbuildinfo

[10:46:42 AM] Project 'src/chatter-app/tsconfig.json' is out of date because output file 'build/chatter-app/tsconfig.tsbuildinfo' does not exist

[10:46:42 AM] Building project '/Users/dirknuyens/Dropbox/teaching/p-en-o-cw/2022-2023-chatter/src/chatter-app/tsconfig.json'...

TSFILE: /Users/dirknuyens/Dropbox/teaching/p-en-o-cw/2022-2023-chatter/build/lib/foo.mjs.map
TSFILE: /Users/dirknuyens/Dropbox/teaching/p-en-o-cw/2022-2023-chatter/build/lib/foo.mjs
TSFILE: /Users/dirknuyens/Dropbox/teaching/p-en-o-cw/2022-2023-chatter/build/lib/foo.d.mts.map
TSFILE: /Users/dirknuyens/Dropbox/teaching/p-en-o-cw/2022-2023-chatter/build/lib/foo.d.mts
TSFILE: /Users/dirknuyens/Dropbox/teaching/p-en-o-cw/2022-2023-chatter/build/chatter-app/chat-client.mjs.map
TSFILE: /Users/dirknuyens/Dropbox/teaching/p-en-o-cw/2022-2023-chatter/build/chatter-app/chat-client.mjs
TSFILE: /Users/dirknuyens/Dropbox/teaching/p-en-o-cw/2022-2023-chatter/build/chatter-app/chat-client.d.mts.map
TSFILE: /Users/dirknuyens/Dropbox/teaching/p-en-o-cw/2022-2023-chatter/build/chatter-app/chat-client.d.mts
TSFILE: /Users/dirknuyens/Dropbox/teaching/p-en-o-cw/2022-2023-chatter/build/chatter-app/tsconfig.tsbuildinfo

> chatter@1.0.0 copy-files
> copyfiles -u 1 src/**/*.html src/**/*.css build/


> chatter@1.0.0 copy-lib
> copyfiles -u 1 build/lib/* build/chatter-app/
```

You should notice that the files in `lib` are in both projects (and are generated twice).

The final command that we execute is to copy the `build/lib` directory inside of the `build/chatter-app` directory such that we obtain `build/chatter-app/lib` there as well... This way our JavaScript code on the web will be able to import from `"./lib/foo.mjs"`.

### The `tsconfig.json` file for the web app

The file `src/chatter-app/tsconfig.json` looks like this:

```json
{
  "extends": "../../tsconfig-base.json",
  "include": ["**/*.mts", "../lib/**/*.mts"],
  "compilerOptions": {
    "lib": ["es2022", "dom"],
    "types": [],
    "rootDirs": ["./", "../"],
    "rootDir": "../",
    "outDir": "../../build/"
  }
}
```

The `"lib"` part tells the TypeScript compiler and language server that we are in the browser context and so we have access to the DOM.

The `"rootDirs"` (plural) is telling the TypeScript compiler and language server that we are going to merge the given paths together in one directory.

This is such that we will be able to write, e.g., in `src/chatter-app/chat-client.mts` the following:

```typescript
import { s } from './lib/foo.mjs';
console.log(s);
```

Note that we are acting as if the `lib` directory is a subdirectory of `src/chatter-app/`. It of course is not!
But the `"rootDirs"` option has instructed the language server to know that we will merge paths such that it will end up as a subdirectory of our current directory. We have to do this ourselves, hence the `"copy-lib"` script in our `package.json` file.

### Testing if it all works...

If you have correctly build the Node and the web code then we first start the chat server:

```shell
DEBUG=* npx tsx src/chat-server/chat-server-script.mts
```

(In fact we could have just build the web code as we are using the TypeScript code here for the Node part...)

Make sure you first start the chat server... It claims port 8080 for the web socket.

Next we start the web server in another terminal:

```shell
npx http-server -c-1 build/chatter-app
```

This will print the address and port number it is serving (URL). Since we did not explicitly specify a port it might pick port 8080 if you start it before the chat server and then things obviously don't work anymore. A port can only be used by one application.

Next you open one or more web browsers and enter this URL. Open the JavaScript console of the web browser to see what is going on.
You should be able to type in text and see it appear in the other clients. You can also open terminal chat clients.

The debug output of the server should show you when a client connects and when messages are being passed around.

The output of the web server will show you which files are being fetched by the web browsers. In particular you should see something like the following:

```
Starting up http-server, serving build/chatter-app

http-server settings:
CORS: disabled
Cache: -1 seconds
Connection Timeout: 120 seconds
Directory Listings: visible
AutoIndex: visible
Serve GZIP Files: false
Serve Brotli Files: false
Default File Extension: none

Available on:
  http://127.0.0.1:8081
  http://10.249.236.57:8081
  http://129.94.176.227:8081
Hit CTRL-C to stop the server

[2023-02-14T23:34:02.123Z]  "GET /" "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.2 Safari/605.1.15"
(node:52897) [DEP0066] DeprecationWarning: OutgoingMessage.prototype._headers is deprecated
(Use `node --trace-deprecation ...` to show where the warning was created)
[2023-02-14T23:34:02.153Z]  "GET /chat-client.mjs" "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.2 Safari/605.1.15"
[2023-02-14T23:34:02.161Z]  "GET /lib/foo.mjs" "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.2 Safari/605.1.15"
[2023-02-14T23:34:10.766Z]  "GET /" "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/109.0.0.0 Safari/537.36"
[2023-02-14T23:34:10.799Z]  "GET /chat-client.mjs" "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/109.0.0.0 Safari/537.36"
[2023-02-14T23:34:10.824Z]  "GET /lib/foo.mjs" "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/109.0.0.0 Safari/537.36"
```

Important to check is that you see lines which say

```
GET /
GET /chat-client.mjs
GET /lib/foo.mjs
```

The first line is fetching the `index.html` file which is loading our `chat-client.mjs` script which imports the `./lib/foo.mjs` file...
