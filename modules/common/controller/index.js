const utils = require('../../../helper/utils'), 
   XLSX = require('xlsx'),
   redisCache = require('../../../startup/redisCaching'),
   {Label} = require('../../label/model'),
   //Content = require('../../content/model'),
   MultiContent = require('../../content/model/multi'),
   Cons_report = require('../../cons_report/model'),
   Cont_report = require('../../cont_report/model'),
   Cons_report_data = require('../../cons_report_data/model'),
   Cp = require('../../cp_profile/model'),
   User = require('../../user/model'),
   Service = require('../../service/model'),
   gravatar = require('gravatar'),
   Label_Service = require('../../label_service/model'), 
   bcrypt = require('bcryptjs'); 
var os = require('os-utils');
var fs = require('fs');
 
const { Console } = require('console');
const myLogger = new Console({
   stdout: fs.createWriteStream('./log/reports-log.txt', { flags: 'a+' })
});

const Licensed_territory = require('../../territory/model/licensed_territory');
const e = require('cors');
const { loggers } = require('winston');
 
const rbtArray = [7,8,9,10,1212,1212];

function convertLabelDate(d){
   if(!d || d.length<=0 || d=="Eternity") return null;
   console.log('convertLabelDate ',d);
   let dated=new Date(Math. round((d - (25567+2)) * 86400 * 1000))
   dated=dated.toLocaleDateString("en-US").split('/')  //3/1/2021
   return dated[2]+'-'+dated[0]+'-'+dated[1];
   /*let part = d.split("-");
   part[1] = part[1].toLowerCase();
   let month = {jan: "01",feb: "02",mar: "03",apr: "04",may: "05",jun: "06",jul: "07",aug: "08",sep: "09",oct: "10",nov: "11",dec: "12"};
   return '20' + part[2] +"-"+month[part[1]]+"-"+ part[0];*/
}
/*
async function chat(req, res) {
   try {
      let chat = await Chat.findOne({
         $or: [
            { thread: req.body.sender_id + req.body.reciever_id },
            { thread: req.body.reciever_id + req.body.sender_id },
         ],
      })
      return utils.sendJSONresponse(
         res,
         utils.Status.OK,
         utils.AppMessages.OPERATION_SUCCESSFUL,
         chat,
      )
   } catch (err) {
      return utils.sendJSONresponse(
         res,
         utils.Status.INTERNAL_SERVER_ERROR,
         err.message,
         {},
      )
   }
}
async function online(req, res) {
   try {
      let resp = await chatService.checkOnline(req.body.ids)
      return utils.sendJSONresponse(
         res,
         utils.Status.OK,
         utils.AppMessages.OPERATION_SUCCESSFUL,
         resp,
      )
   } catch (err) {
      return utils.sendJSONresponse(
         res,
         utils.Status.INTERNAL_SERVER_ERROR,
         err.message,
         {},
      )
   }
}
async function sum(data, key) {
   //  return data.reduce((a, b) => a + (b[key] || 0), 0)
   const d = JSON.parse(await redisCache.getAsyncData_Redis('key:' + key))
}
function RoundHalfDown(num) {
   return -Math.round(-num);
}*/
function toFix(num,limit=2) {
   if(!num)
      return 0
   return parseFloat(num.toFixed(limit))
}
 
function convertDate(d){
   var parts = d.split("-");
   parts[0] = parts[0].toLowerCase();
   var months = {jan: "01",feb: "02",mar: "03",apr: "04",may: "05",jun: "06",jul: "07",aug: "08",sep: "09",oct: "10",nov: "11",dec: "12"};
   return parts[1].trim()+"-"+months[parts[0]]+"-"+10;
}
/** Service report 
 * Upload Report -> Service wise
*/
async function uploadAll(req, res) {
   try {
      if (req.file) {
         let workbook = XLSX.readFile(req.file.path);
         let sheet_name = workbook.SheetNames; 
         req.body.data = JSON.parse(req.body.data);
         let start_date = req.body.start_date;
         let end_date = req.body.end_date;
         let date = req.body.date;
         let serviceId = req.body.service_id;

         if(req.body.excel_type == 2){
            console.log('date ',date);
            date  = convertDate(sheet_name[0]);
            console.log('date after ',date);
            start_date = date
            end_date = date
         } 
         await uniqueServiceWiseReport(
            req.body.excel_type == 2? XLSX.utils.sheet_to_json(workbook.Sheets[sheet_name[0]]) : XLSX.utils.sheet_to_json(workbook.Sheets[req.body.type]),
            req.body.data,
            start_date,
            end_date,
            date,
            res,
            serviceId
         )
         os.cpuUsage(function (v) {
            console.log('CPU Usage (%): ' + v)
         })
      } 
      else
         return utils.sendJSONresponse(
            res,
            utils.Status.BAD_REQUEST,
            utils.AppMessages.DATA_NOT_FOUND,
            {},
         )
   } catch (err) {
      console.log(err)
   }
}
async function uniqueServiceWiseReport(sheetData, body, start_date, end_date, date,res,serviceId){
   await myLogger.log("************ Service Revenue Report Upload For Service: "+serviceId+" - "+new Date().toLocaleString()+" ************"+'\n' );

   let final = []
   let gross_revenue_total = 0, total_duration = 0, total_stream = 0, total_label_revnue = 0;
   const length = sheetData.length;
   total_duration = sheetData.reduce((a, b) => a + (b['Duration'] || 0), 0);
   total_stream = sheetData.reduce((a, b) => a + (b['Streams'] || 0), 0);
   let i = 0;
   let labelNotExist=[];

   let consReport=await new Cons_report({
      gross_revenue_total: toFix(gross_revenue_total),
      shareable_revenue: toFix(body.shareable_revenue),
      total_duration: toFix(total_duration),
      total_stream: toFix(total_stream),
      total_revenue: toFix(body.total_revenue),
      bad_debt: body.bad_debt,
      rt_revenue: toFix(body.rt_revenue),
      label_share: body.label_share, 
      digital_spend: body.digital_spend,
      company_share: body.company_share,
      service_fee: body.service_fee,
      fee_share: body.fee_share, 
      date : date,
      start_date: start_date,
      end_date: end_date,
      service_id: serviceId,
   }).save();
   consReport = consReport.toJSON();
   for (i; i < length; i++) {
      if (sheetData[i][' Label ']) 
         sheetData[i]['Label'] = sheetData[i][' Label '];

      if(((!sheetData[i]['Label'] || sheetData[i]['Label'] == '') && !sheetData[i]['Streams'] && !sheetData[i]['Duration']) && i < length - 1)
         continue

      if (sheetData[i][' New Label ID '])
         sheetData[i]['New Label ID'] = sheetData[i][' New Label ID '];

      if (sheetData[i][' Parent Label '])
         sheetData[i]['Parent Label'] = sheetData[i][' Parent Label '];
         
      if (!sheetData[i]['Label'] || sheetData[i]['Label'] == '')
         sheetData[i]['Label'] = 'un_labeled';
      
      if(!sheetData[i]['New Label ID'])
         sheetData[i]['New Label ID'] = '00000000-00000000';

      if(sheetData[i]['Label'] == "UNQUALIFIED")
         sheetData[i]['New Label ID'] = '00000000-00000001'; 

      let label = JSON.parse(
         await redisCache.getAsyncData_Redis('label:' + sheetData[i]['New Label ID']),
      )
      let rv;
      if(serviceId == 6)
      {
         if(sheetData[i]['MG/Non-MG'] == 'Non-MG' || sheetData[i][' MG/Non-MG '] == 'Non-MG') 
            total_label_revnue += sheetData[i]['Label Revenue']
         
         rv = (sheetData[i]['Streams'] / total_stream) * body.shareable_revenue;
      }
      else if(rbtArray.includes(parseInt(serviceId)))
         rv = sheetData[i]['Streams'] * body.shareable_revenue;
      else
         rv = (sheetData[i]['Duration'] / total_duration) * body.shareable_revenue;

      gross_revenue_total += rv;
      
      if(label){
         final.push({
            cons_report_id: consReport.id, 
            label_id: label.label_id,
            cp_id: label.cp_id,
            label_name: label.title,
            parent_label_name: sheetData[i]['Parent Label'] ? sheetData[i]['Parent Label'] : label.title,
            duration: toFix(sheetData[i]['Duration']),
            type: sheetData[i]['MG/Non-MG'] || sheetData[i][' MG/Non-MG '] || 'un_label',
            duration_percent: toFix(((sheetData[i]['Duration'] / total_duration) * 100),4),
            stream: toFix(sheetData[i]['Streams']),
            stream_percent: toFix(((sheetData[i]['Streams'] / total_stream) * 100),4),
            label_gross_revenue: toFix(rv),
            label_revenue: sheetData[i]['Label Share'] ? toFix(rv * sheetData[i]['Label Share']) : 0,
            label_share: toFix(sheetData[i]['Label Share'],4) || 0,
            service_id: serviceId,
            date : date,
            start_date: start_date,
            end_date: end_date, 
         })
      }
      else{
         myLogger.log('Label is not available =');
         myLogger.log("sheetData[i]['New Label ID'] ",sheetData[i]['New Label ID']);
         console.log('Label is not available =');
         console.log("sheetData[i]['New Label ID'] ",sheetData[i]['New Label ID']);
         labelNotExist.push(sheetData[i]['New Label ID']);
      } 
   }
   new Cons_report({ id: consReport.id })
   .save({ 
      gross_revenue_total: toFix(gross_revenue_total), 
      total_duration: toFix(total_duration),
      total_stream: toFix(total_stream),
      rt_revenue: toFix(body.shareable_revenue - total_label_revnue)
   }, { update: true, patch: true })
   .then((resp) => {
      console.log('Updated ',resp);
   })
   .catch((err) => {
      console.log('error ',err);
   })  
   myLogger.log('content to add in cons_report_data ',final.length);
   myLogger.log('Labels that did not exist ',labelNotExist.length);  

   console.log('content to add in cons_report_data ',final.length);
   console.log('Labels that did not exist ',labelNotExist.length);  
   let accounts = Cons_report_data.forge(final);
   try {
      accounts.invokeThen('save').then(function (e) { 
         return utils.sendJSONresponse(
            res,utils.Status.OK,utils.AppMessages.OPERATION_SUCCESSFUL,{},
         )
      })
      .catch((err) => {
         console.log(err)
         return utils.sendJSONresponse(
            res,utils.Status.NOT_FOUND,utils.AppMessages.OPERATION_UNSUCCESSFUL,{ err: err },
         )
      })
   } 
   catch (err) {
      return utils.sendJSONresponse(
         res,utils.Status.NOT_FOUND,utils.AppMessages.OPERATION_UNSUCCESSFUL,{ err: err },
      )
   }  
}


async function uniqueContentWiseReport(data,start_date,end_date,date,res,service){
   myLogger.log("************ Content Usage Report Upload - "+new Date().toLocaleString()+" ************"+'\n' );

   let final = [], content={}, labelRedis={},noLabel=0,dupContent=0;
   const length = data.length;
   myLogger.log('uniqueContentWiseReport length ',length,' for service ',service); 
   console.log('uniqueContentWiseReport length ',length,' for service ',service); 
   let contNotExist=[];
   let i = 0;
   for (i; i < length; i++) {
      if (data[i][' ContentID ']) 
         data[i]['ContentID'] = data[i][' ContentID '];
      
      if (data[i][' Label ']) 
         data[i]['Label'] = data[i][' Label '];
      
      if (data[i][' Streams ']) 
         data[i]['Streams'] = data[i][' Streams '];

      if (data[i][' Duration ']) 
         data[i]['Duration'] = data[i][' Duration '];

      if (!data[i]['Label'] || data[i]['Label'] == '')
         data[i]['Label'] = 'un_labeled'
       
      if (!data[i]['ContentID'] || data[i]['ContentID'] == '') 
         data[i]['ContentID'] = 'no_id'
      content = JSON.parse(
         await redisCache.getAsyncData_Redis('Content:' + data[i]['ContentID']+'-'+service),
      );
         
      if (content && content.content_id){
         labelRedis = JSON.parse(
            await redisCache.getAsyncData_Redis('label:' + content.label_id),
         );
         if(labelRedis && labelRedis.title){
            final.push({
               label_id: content.label_id,
               label_name: labelRedis.title,
               content_id: content.content_id,
               cp_id: content.cp_id,
               cp_name: content.cp_name,
               old_content_id: content.old_content_id,
               streams: toFix(data[i]['Streams']) || 0,
               duration: toFix(data[i]['Duration']) || 0,
               service_id: service,
               start_date: start_date,
               end_date: end_date,
               date:date
            }); 
         }
         else{
            // myLogger.log("Label not found  for content ",JSON.parse(JSON.stringify(content)));
            myLogger.log("Label not found  for content ",content);
            console.log("Label not found  for content ",content);
            noLabel++;
         }
      } 
      else{
         // myLogger.log('Content did not exist ',JSON.parse(JSON.stringify(data[i])));
         myLogger.log('Content did not exist ',data[i]);
         console.log('Content did not exist ',data[i]);
         contNotExist.push(data[i]['ContentID']);
      }
   }
   myLogger.log('No labels: ',noLabel);  
   myLogger.log('content to add in cont_report: ',final.length);  
   myLogger.log('Total content that did not exist: ',contNotExist.length);

   console.log('No labels: ',noLabel);
   console.log('content to add in cont_report: ',final.length);  
   console.log('Total content that did not exist: ',contNotExist.length);

   //console.log('final ',final);
   var accounts = Cont_report.forge(final)
   try {
      console.log('In try...');
      accounts.invokeThen('save')
      .then(function (e) {
         // collection models should now be saved... 
         return utils.sendJSONresponse(res,utils.Status.OK,utils.AppMessages.OPERATION_SUCCESSFUL,{},)
      })
      .catch((err) => {
         console.log('In catch1...',err);
         return utils.sendJSONresponse(res,utils.Status.NOT_FOUND,utils.AppMessages.OPERATION_UNSUCCESSFUL,{ err: err },);
      })
   } catch (err) {
      console.log('In catch2...',err);
      return utils.sendJSONresponse(res,utils.Status.NOT_FOUND,utils.AppMessages.OPERATION_UNSUCCESSFUL,{ err: err },);
   }  
}

/**
 * Upload Report -> Content wise
 */
async function uploadAllCon(req, res) {
   try {
      if (req.file) {
         let workbook = XLSX.readFile(req.file.path);
         const start_date = req.body.start_date;
         const end_date = req.body.end_date;
         const date = req.body.date;
         const serviceId = req.body.service_id;

         await uniqueContentWiseReport(
            XLSX.utils.sheet_to_json(workbook.Sheets[req.body.type]),
            start_date,
            end_date,
            date,
            res,
            serviceId
         )
         os.cpuUsage(function (v) {
            console.log('CPU Usage (%): ' + v)
         });
      } 
      else
         return utils.sendJSONresponse(
            res,
            utils.Status.BAD_REQUEST,
            utils.AppMessages.DATA_NOT_FOUND,
            {},
         )
   } catch (err) {
      console.log(err)
   }
}

const uploadCp = async (req, res) => {
   try { 
      let length = req.body.length;
      console.log('CP to upload ',length);
      if(!length)
         return utils.sendJSONresponse(res, utils.Status.NO_CONTENT,"data is empty", {}, );
         
      let i = 0,cpUploaded=0;
      let reSubmit = [];
      for(i;i<length;i++){ 
         if(!req.body[i] || !req.body[i].CP){
            console.log('no cp ');
            continue;
         }
         let users = await User.where('name', req.body[i].CP).count();
         console.log('CP in user ',req.body[i].CP,' = ',users);
         if (users>0) {
            reSubmit.push(req.body[i].CP);
            continue;
         } 
          
         let avatar = gravatar.url(req.body[i].CP, { s: '200', r: 'pg', d: 'mm', });
         const newUser = {
            email: req.body[i].CP_ID,
            name: req.body[i].CP,
            password: "12345678",
            role: "3",
            address:req.body[i]['CP Category'],
            status: 1,
            avatar,
         };
         newUser.password = bcrypt.hashSync(newUser.password, 10)
         await new User(newUser).save().then(async (user) => {
            let cpStore =await new Cp({
               cp_name:req.body[i].CP,
               cp_id:req.body[i].CP_ID,
               cp_email: req.body[i].CP_ID,
               comp_address:req.body[i]['CP Category'],
               category_id: req.body[i]['CP_Category_ID'],
               acquisition: req.body[i]['Acquisition'],
               user_id:user.attributes.id
            }).save();
            cpStore = cpStore.toJSON();  
            if(cpStore.cp_id){
               redisCache.setData_Redis("cp:"+cpStore.cp_id,cpStore);
               cpUploaded++;
            } 
         }) 
      }
      console.log('i ',i,' total length ',length);
      console.log('reSubmit count ',reSubmit.length);
      console.log('cpUploaded ',cpUploaded);
      return utils.sendJSONresponse(
         res,
         utils.Status.CREATED,
         utils.AppMessages.OPERATION_SUCCESSFUL,
         reSubmit,
      )
   } catch (err) {
      return utils.sendJSONresponse(
         res,
         utils.Status.INTERNAL_SERVER_ERROR,
         err.message,
         {},
      )
   }
}
async function addLabelService(data){
   let serviceId=[];
   let servData=await Service.where('type',1).get();
   servData=servData.toJSON();
   let j=0;
   //let title="";
   console.log('servData.title ',servData);
   for(j;j<servData.length;j++){
      
      if(!servData[j].title) 
         continue;
      // title=servData[j].title.split(' ');
      // title=(title.length>1)?0:title[0];  //as there are no "-Label-Old-Id" for RBT
      // console.log('title ',title);
      if(data[servData[j].title])
         serviceId.push({'id':servData[j].id,'label':servData[j].title});
   }
   
   console.log('serviceId',serviceId.length);
   let i=0;
   let labelData=[];
   let oldLabelId='';
   for(i;i<serviceId.length;i++){
      console.log('service_id ',serviceId[i].id);
      if(serviceId[i].label) 
         oldLabelId=data[serviceId[i].label+'-Label-Old-Id'];

      console.log('a ',oldLabelId,' b ',data['Label Share'],' c ',data['RV Share'],' d ',data['Consultant Share']);
      labelData = await new Label_Service({title: data['Sub Label'],
         'service_id':serviceId[i].id,
         'old_label_id':oldLabelId || '',
         'label_id':data['Label_ID'] || '',
         'label_share':data['Label Share'] || 0,
         'rv_share':data['RV Share'] || 0,
         'consultant_share':data['Consultant Share'] || 0,
      }).save()
      labelData = labelData.toJSON()
      new Licensed_territory({
         label_service_id: labelData.id,
         territory: data['Territory'],
         region: data['Territory'],
         status:1
      }).save()
   }

}
const uploadLabel = async (req, res) => {
   await myLogger.log("************ Labels Upload - "+new Date().toLocaleString()+" ************"+'\n' );

   console.log('in uploadLabel ');
   try { 
      let length = req.body.length;
      myLogger.log('Total length ',length);
      console.log('Total length ',length);
      if(!length)
         return utils.sendJSONresponse( res, utils.Status.NO_CONTENT, "data is empty", {},);
        
      let reSubmit = []; 
      let labelUploaded=0, i = 0;
      let noLabelId=[],labelStore=[];
      let labels='';
      for(i;i<length;i++){ 
         console.log('Label_ID ',req.body[i]['Label_ID']);
         if(!req.body[i] || !req.body[i]['Label_ID'] ){
            myLogger.log('no Label_ID ',req.body[i]['Label_ID']);
            console.log('no Label_ID ',req.body[i]['Label_ID']);
            noLabelId.push(req.body[i]);
            continue;
         }
         labels = await Label.where('label_id', req.body[i]['Label_ID'])
         .where('cp_id', req.body[i]['CP_ID']).count();
         if (labels>0) {
            reSubmit.push(req.body[i]['Label_ID']);
            continue;
         } 

         console.log('storing label ',req.body[i]['Label_ID']);
         labelStore=await new Label({
               'label_id':req.body[i]['Label_ID'], 
               'title':req.body[i]['Sub Label'],
               'cp_id':req.body[i]['CP_ID'],
               'cp_name':req.body[i]['CP'],
               'label_category':req.body[i]['Sub_Label_Category_ID'] || '',
               'poc1_name':req.body[i]['POC-1 Name'] || '', 
               'poc1_designation':req.body[i]['Designation'] || '',
               'poc1_contact':req.body[i]['POC-1 Contact'] || '',
               'poc1_email':req.body[i]['POC-1 Email'] || '',
               'poc2_name':req.body[i]['POC-2 Name'] || '',
               'poc2_designation':req.body[i]['POC-2 Designation'] || '',
               'poc2_contact':req.body[i]['POC-2 Contact'] || '',
               'poc2_email':req.body[i]['POC-2 Email'] || '',
               //'label_share':req.body[i]['Label Share'] || 0,
               //'rv_share':req.body[i]['RV Share'] || 0,
               //'consultant_share':req.body[i]['Consultant Share'] || 0, 
               'mg_amount_usd':req.body[i]['MG Amount in USD'] || 0, 
               'mg_amount_pkr':req.body[i]['MG Amount in PKR'] || 0,
               //'old_label_id':req.body[i]['Label ID_OLD'] || '',
               'acquisition': req.body[i]['Acquisition Type'] || '',
               'start_date': convertLabelDate(req.body[i]['Start Date']) || null,
               'end_date': convertLabelDate(req.body[i]['End Date']) || null,
         }).save(null, {method: 'insert'});
         labelStore = labelStore.toJSON();  
         if(labelStore.label_id){
            console.log('storing in radis ',labelStore.label_id);
            redisCache.setData_Redis("Label:"+labelStore.label_id,labelStore);
            labelUploaded++;
         }
         
         await addLabelService(req.body[i]);
      }
      myLogger.log('Labels uploaded ',labelUploaded);
      myLogger.log('No label id ',noLabelId.length);
      myLogger.log('Labels already exist ',reSubmit.length);

      console.log('Labels uploaded ',labelUploaded);
      console.log('No label id ',noLabelId.length);
      //console.log(noLabelId);
      console.log('Labels already exist ',reSubmit.length);
      console.log(reSubmit);
      return utils.sendJSONresponse(
         res,
         utils.Status.CREATED,
         utils.AppMessages.OPERATION_SUCCESSFUL,
         reSubmit,
      );
   } catch (err) {
      return utils.sendJSONresponse(
         res,
         utils.Status.INTERNAL_SERVER_ERROR,
         err.message,
         {},
      )
   }
}
// async function addContentService(data,content_id){
//    let serviceId=[];
//    let servData=await Service.where('type',1).get();
//    let j=0;
//    let title="";
//    for(j;j<servData.models.length;j++){
//       title=servData.models[j].title.split(' ');
//       title=(title.length>1)?0:title[0];  
//       if(data[servData.models[j].title])
//          serviceId.push({'id':servData.models[j].id,'label':title});
//    }

//    let i=0; 
//    let oldContentId='';
//    for(i;i<serviceId.length;i++){
//       console.log('service_id ',serviceId.id,' old content id ',content_id);
//       if(serviceId.label) oldContentId=data[serviceId.label+'-Content-Old-Id'];

//       console.log('oldContentId ',oldContentId);
//       await new Content_Service({
//          'service_id':serviceId.id,
//          'old_content_id':oldContentId || '',
//          'content_id':content_id || '',
//       }).save();
//    } 
// }

/** Upload main content report */
const uploadContent = async (req, res) => {
   await myLogger.log("************ Content Upload - "+new Date().toLocaleString()+" ************"+'\n' );
   try {
      let serviceId=(req.body.service_id)?req.body.service_id:2;
      console.log('serviceId ',serviceId);
     
      let i = 0,isContentExist=0;//,sequence=0,
      length = req.body.data.length;
      myLogger.log("length in start =====================",length)
      console.log("length in start =====================",length)
      if(!length)
         return utils.sendJSONresponse( res, utils.Status.NO_CONTENT, "data is empty", {})

      //let lastId = 100000
      let reSubmit = []
      let final = [],content={};
      let cpID='',cpData='';
      let noCpName=0;
      let contentExist=0;
      let noLabelId=0;
      for(i;i<length;i++){  
         isContentExist = JSON.parse(await redisCache.getAsyncData_Redis('Content:'+req.body.data[i]['content_id']+'-'+serviceId));
       
         if(isContentExist){
            contentExist++;
            myLogger.log("Content Already exist ",req.body.data[i]['content_id']);
            console.log("Content Already exist ",req.body.data[i]['content_id']);
            continue;
         } 
            
         
         if(!req.body.data[i]['Label_ID']){
            noLabelId++;
            myLogger.log("Label_ID not found ",req.body.data[i]);
            console.log("Label_ID not found ",req.body.data[i]);
            continue;
         }   
         cpID=req.body.data[i]['Label_ID'].split('-'); //As they are not sending cp id in content report
         if(cpID.length<=1){
            noLabelId++
            myLogger.log("Label_ID is not correct ",req.body.data[i]);
            console.log("Label_ID is not correct ",req.body.data[i]);
            continue;
         }
         cpID=cpID[0];
         //sequence = JSON.parse(await redisCache.getAsyncData_Redis('sequence_cp:' + cpID));
         cpData=JSON.parse(await redisCache.getAsyncData_Redis("cp:"+cpID));
         if(!cpData || !cpData.cp_name){
            noCpName++;
            continue;
         }
         // if(sequence)
         //    lastId = sequence + 1
         // else 
         //    lastId = 100000
         //lastId=Math.floor(Date.now() * Math.random());

         //redisCache.setData_Redis('sequence_cp:'+cpID, lastId);
         content={
            'content_id':req.body.data[i]['Label_ID'] + '-' + (req.body.data[i]['category_id'] || 00) + '-' + (req.body.data[i]['genre_id']|| 00) + '-' + req.body.data[i]['content_id']+ '-' +serviceId , 
            'old_content_id':req.body.data[i]['content_id'], 
            'label_id':req.body.data[i]['Label_ID'], 
            'title':req.body.data[i]['content_title'],
            'cp_id':cpID,
            'sub_category_id':req.body.data[i]['subcategory_id'] || '',
            'sub_category':req.body.data[i]['subcategory_title'] || '', 
            'type':req.body.data[i]['content_type'] || '',
            'album_id':req.body.data[i]['album_id'] || '',
            'album':req.body.data[i]['album_title'] || '',
            'artist_id':req.body.data[i]['artist_id'] || '',
            'artist':req.body.data[i]['artist_title'] || '',
            'category_id':req.body.data[i]['category_id'] || '',
            'category':req.body.data[i]['category_title'] || '', 
            'mood_id':req.body.data[i]['mood_id'] || '',
            'mood':req.body.data[i]['mood_title'] || '',
            'genre_id':req.body.data[i]['genre_id'] || '', 
            'genre':req.body.data[i]['genre_title'] || '', 
            'label_title':req.body.data[i]['label_title'] || '',
            'cp_name':cpData.cp_name,
            'service_id':serviceId
         };
         final.push(content) 
         redisCache.setData_Redis('Content:'+content.old_content_id+'-'+content.service_id,content); 
      }
      myLogger.log('contentExist ',contentExist);
      myLogger.log('noLabelId ',noLabelId);
      myLogger.log('noCpName ',noCpName);
      myLogger.log("Valid content to Insert ========================"+final.length + '\n');

      console.log('contentExist ',contentExist);
      console.log('noLabelId ',noLabelId);
      console.log('noCpName ',noCpName);
      console.log("Valid content to Insert ========================"+final.length);
      var accounts = MultiContent.forge(final)
      try {
         accounts
         .invokeThen('save')
         .then(function (e) {
            // collection models should now be saved... 
            return utils.sendJSONresponse(res, utils.Status.OK, utils.AppMessages.OPERATION_SUCCESSFUL,reSubmit)
         })
         .catch((err) => {
            console.log('uploadContent error: ',err)
            return utils.sendJSONresponse(
               res,
               utils.Status.NOT_FOUND,
               utils.AppMessages.OPERATION_UNSUCCESSFUL,
               { err: err },
            )
         }) 
      } catch (err) {
         return utils.sendJSONresponse(
            res,
            utils.Status.NOT_FOUND,
            utils.AppMessages.OPERATION_UNSUCCESSFUL,
            { err: err },
         )
      }
      
   } catch (err) {
      return utils.sendJSONresponse(
         res,
         utils.Status.INTERNAL_SERVER_ERROR,
         err.message,
         {},
      )
   }
}
const reportLogs = async (req, res) => {
   try { 
      if (req.body.reportAction == 'dl'){
         res.download('./log/reports-log.txt', 'reports-logs.txt', function(err) {
            if(err){
               console.log('Download log report error: ',err);
               return utils.sendJSONresponse(
                  res,
                  utils.Status.NOT_FOUND,
                  utils.AppMessages.OPERATION_UNSUCCESSFUL,
                  {err: err},
               );
            }
         })
      }
      else{
         // fs.writeFile('./log/reports-log.txt', '', function(){console.log('File content cleared!')})
         fs.truncate('./log/reports-log.txt', 0, function(err) {
            if (err){
               console.log('Truncate file error: ', err);
               return utils.sendJSONresponse(
                  res,
                  utils.Status.NOT_FOUND,
                  utils.AppMessages.OPERATION_UNSUCCESSFUL,
                  {},
               );
            }
            console.log('File Content Deleted');
            return utils.sendJSONresponse(
               res,
               utils.Status.OK,
               utils.AppMessages.OPERATION_SUCCESSFUL,
               {},
            );
         });
      }
   } catch (err) {
      return utils.sendJSONresponse(
         res,
         utils.Status.INTERNAL_SERVER_ERROR,
         err.message,
         {},
      )
   }
}

module.exports = {
   //chat: chat,
   //online: online,
   uploadCp: uploadCp,
   uploadLabel: uploadLabel,
   uploadContent:uploadContent,
   uploadAll: uploadAll,
   uploadAllCon: uploadAllCon,
   reportLogs: reportLogs
}
