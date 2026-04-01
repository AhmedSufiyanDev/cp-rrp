let clientNumber = 0
let clientsSockets = {},
   { Chat } = require('../modules/common/model')
var io

let mobileSocketIoConnection = (connection) => {
   io = connection //to access it globally in this module

   io.on('connection', (socket) => {
      console.log(++clientNumber, ' user connected')
      if (socket.handshake.query && socket.handshake.query['userId']) {
         //getting user user ID
         let userId = socket.handshake.query['userId']
         console.log('userId', userId)
         if (
            typeof clientsSockets[userId] == 'undefined' &&
            !clientsSockets[userId]
         ) {
            clientsSockets[userId] = []
            clientsSockets[userId].push(socket.id)
         } else {
            clientsSockets[userId].push(socket.id)
         }
      }

      console.log(clientsSockets)
      console.log(socket.handshake.query['userId'])

      socket.on('error', (error) => {
         console.log(socket.id, error)
      })

      socket.on('data', (data) => {
         sendSocketFeed(data.sender_id, data.reciever_id, data, 'data')
         Chat.findOneAndUpdate(
            {
               $or: [
                  { thread: data.sender_id + data.reciever_id },
                  { thread: data.reciever_id + data.sender_id },
               ],
            },
            {
               thread: data.sender_id + data.reciever_id,
               $push: { history: data },
            },
            { upsert: true },
         ).exec()
      })
      socket.on('disconnect', () => {
         //Removing Socket from Client Sockets
         if (socket.handshake.query && socket.handshake.query['userId']) {
            --clientNumber
            let userId = socket.handshake.query['userId']
            if (
               typeof clientsSockets[userId] != 'undefined' &&
               clientsSockets[userId]
            ) {
               if (clientsSockets[userId].indexOf(socket.id) !== -1) {
                  clientsSockets[userId].splice(socket.id, 1) //Pop socket from array
                  if (clientsSockets[userId].length == 0) {
                     delete clientsSockets[userId]
                  }
               }
            }
         }
         // console.log(
         //    'Disconnecting Socket',
         //    socket.handshake.query,
         //    socket.id,
         //    clientNumber,
         //    clientsSockets,
         // )
      })
   })
}

let sendSocketFeed = (sender, userId, socketData, eventName) => {
   if (clientsSockets[userId]) {
      let socketIDs = clientsSockets[userId]
      socketIDs.forEach((socket) => {
         //  console.log('Sending Data To Web Socket:', userId, 'Total Sockets', clientsSockets /*,  io, io.sockets */ );
         io.sockets.to(socket).emit(eventName, socketData)
      })
   }
}
let checkOnline = (userIds) => {
   let i = 0
   let length = userIds.length
   let resp = []
   for (i; i < length; i++) {
      if (clientsSockets[userIds[i]])
         resp.push({ id: userIds[i], status: true })
      else resp.push({ id: userIds[i], status: false })
      if (i == length - 1) return resp
   }
}
module.exports = {
   mobileSocketIoConnection: mobileSocketIoConnection,
   sendSocketFeed: sendSocketFeed,
   checkOnline: checkOnline,
}

/* 


// Import net module.
var net = require('net');

// This function create and return a net.Socket object to represent TCP client.
function getConn(connName){

    var option = {
        host:'localhost',
        port: 9999
    }

    // Create TCP client.
    var client = net.createConnection(option, function () {
        console.log('Connection name : ' + connName);
        console.log('Connection local address : ' + client.localAddress + ":" + client.localPort);
        console.log('Connection remote address : ' + client.remoteAddress + ":" + client.remotePort);
    });

    client.setTimeout(1000);
    client.setEncoding('utf8');

    // When receive server send back data.
    client.on('data', function (data) {
        console.log('Server return data : ' + data);
    });

    // When connection disconnected.
    client.on('end',function () {
        console.log('Client socket disconnect. ');
    });

    client.on('timeout', function () {
        console.log('Client connection timeout. ');
    });

    client.on('error', function (err) {
        console.error(JSON.stringify(err));
    });

    return client;
}

// Create a java client socket.
var javaClient = getConn('Java');

// Create node client socket.
var nodeClient = getConn('Node');

javaClient.write('Java is best programming language. ');

nodeClient.write('Node is more better than java. ');

*/
