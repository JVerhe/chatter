# Chatter

By using this program, the user agrees to the terms of use located in TERMSOFUSE.txt

The Chatter-server will store all Users, Messages and Channels in the Database  
The Database is stored in JSON-format in the assets/database folder  
The assets/database/attachments folder contains all the encoded files sent by _\sendfile_

## Create an empty Database

This will **override** any existing Database in assets/database/  
Use this command if you get a LOAD-ERROR: readFile

```shell
npm run reset-database
```

## Start the Server in the terminal

```shell
npm run server
```

By default this will start an unsecured websocket server on port 8080.

To set up a [local tunnel](https://github.com/localtunnel/localtunnel), instead run

```shell
npm run server -- --localtunnel
```

The local tunnel url will be printed to stdout.

## Start a Client in another terminal

(You can start multiple clients)

Use _/help_ to view all possible commands

```shell
npm run client
```

By default the client will try to connect to `ws://localhost:8080`.

To connect to another server, pass a URL.

```shell
npm run client https://example.com/
```
