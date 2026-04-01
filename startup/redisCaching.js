const { Seeder } = require('knex')
const { promisify } = require('util'),
      {Label} = require('../modules/label/model'),
      CP = require('../modules/cp_profile/model'),
      Content = require('../modules/content/model');
      //bookshelf = require('../bookshelf');
//Redis Configuration

let redis = require('redis'),
   redisServer = 'localhost',
   redisPort =  6379,
   client = redis.createClient(redisPort, redisServer)

client.on('connect', () => {
   console.log('Connected to Redis Successfully', redisPort)
})

client.on('error', err => {
   console.log('Error in redis ' + err)
})

let setData_Redis = (key, value) => {
   client.set(key.toString(), JSON.stringify(value), err => {
      if (err) {
         console.log('err', err)
      } 
   })
}

let expireat = (key, value) => {
   client.expireat(key, value)
}
let getAsyncData_Redis = promisify(client.get).bind(client)

let getData_Redis = key => {
   client.get(key, (err, data) => {
      if (err) {
         console.log('Error getting redis key')
         return false
      }
      if (data) {
         return JSON.parse(data.toString())
      } else {
         console.log('Data Not Found Against Provided key')
         return false
      }
   })
}

let deleteData_Redis = key => {
   client.del(key)
   console.log('delete In Redis KEY:DATA', key)
}

// async function fun() {
//     let Id = "5b8cfdfe257d8c763b3970f3";
//     let getLog = JSON.parse(await getAsyncData_Redis("log:" + Id));
//     deleteData_Redis("log:" + Id);
// }

// fun();
async function seeder_label(){
   let label = await new Label().fetchAll()
    
   label = label.toJSON()
   let i = 0 
   const length = label.length
   for (; i < length; i++) { 
      if(label[i].label_id) setData_Redis("label:"+label[i].label_id,label[i])
   }
}

seeder_label()

async function seeder_cp(){
   let cp = await new CP().fetchAll();
   cp = cp.toJSON();
   let i = 0; 
   const length = cp.length;
   for (; i < length; i++) { 
      if(cp[i].cp_id) setData_Redis("cp:"+cp[i].cp_id,cp[i])
   }
}

seeder_cp()


// async function seeder_content(){
//    try {
//       let length = 1; 
//       //let page=1;
//       let pageSize=500;
//       let offset=0
//       let dataArray=[],dataObject={};
//       let contentIdSet=new Set(),contentData=[];
//       let j=0,i=0;
//       let query="";
//       while (length != 0) {
//          query="SELECT DATE_FORMAT(cont_rep.date, '%Y-%m-%d') AS date, content.*"+
//          " from(  SELECT "+
//             "content.content_id, content.label_id, content.cp_id, content.cp_name, content.old_content_id, content.service_id"+
//          " FROM content"+  
//          "    LIMIT "+offset+","+pageSize+
//          ") AS content"+
//          " LEFT OUTER JOIN cont_report AS cont_rep ON content.content_id = cont_rep.content_id;";

//          // query="SELECT  content.content_id,content.label_id,content.cp_id,content.cp_name,content.old_content_id,content.service_id,DATE_FORMAT(cont_rep.date,'%Y-%m-%d') AS date,cont_rep.start_date,cont_rep.end_date "+
//          // "FROM content AS content "+
//          // "LEFT JOIN cont_report AS cont_rep ON content.content_id = cont_rep.content_id "+
//          // "LIMIT "+offset+","+pageSize+";"
//          //console.log('query ',query);
//          //"WHERE content.content_id='10110060-10166-213-1-72-6580-6';";
//          contentData =  await bookshelf.knex.raw(query); 
//          contentData=contentData[0];
//          console.log("Total Records ",contentData.length);
//          dataArray = [];
//          dataObject = {};
//          contentIdSet = new Set();

//          for (const content of contentData) {
//             if (!contentIdSet.has(content.content_id)) {
//                contentIdSet.add(content.content_id);
//                dataObject[content.content_id] = {
//                   content_id: content.content_id,
//                   label_id: content.label_id,
//                   cp_id: content.cp_id,
//                   cp_name: content.cp_name,
//                   old_content_id: content.old_content_id,
//                   service_id: content.service_id,
//                   contentReport: [],
//                };
//             }
//             dataObject[content.content_id].contentReport.push(content.date);
//          }

//          dataArray.push(...Object.values(dataObject));
      
//          i = 0 
//          length = dataArray.length
//          console.log("***** length",length , " offset ",offset)
//          for (; i < length; i++) { 
//             if(dataArray[i].old_content_id)
//                setData_Redis('Content:'+dataArray[i].old_content_id+'-'+dataArray[i].service_id,dataArray[i])
//          }
//          offset+=pageSize;
//       }
      
//    } catch (error) {
//       console.log("content redis error: ", error)
//    }
  
// }

async function seeder_content(){
   let length = 1;
   let page=1;
   let pageSize=100000;
   while (length != 0) {
      let content = await new Content()
      .fetchPage({
         pageSize: pageSize,
         page: page,
      })
      content = content.toJSON()
      // let i; 0
      length = content.length
      console.log("*****",length , page)
      for (let i = 0; i < length; i++) {
         if(content[i].old_content_id)
            setData_Redis('Content:'+content[i].old_content_id+'-'+content[i].service_id,content[i])
      }
      page++
   } 
}

// seeder_content()
module.exports = {
   setData_Redis: setData_Redis,
   expireat: expireat,
   getData_Redis: getData_Redis,
   deleteData_Redis: deleteData_Redis,
   getAsyncData_Redis: getAsyncData_Redis,
}
