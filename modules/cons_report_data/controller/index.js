const Cons_report = require('../model')
const utils = require('../../../helper/utils')

var bookshelf = require('./../../../bookshelf')


const store = async (req, res) => {
   try {
      let cons_report = await new Cons_report(req.body).save()
      return utils.sendJSONresponse(
         res,
         utils.Status.CREATED,
         utils.AppMessages.OPERATION_SUCCESSFUL,
         cons_report,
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

const cons_report = async (req, res) => {
   try {
      let cons_report = await Cons_report.where('id', req.params.id).get()
      cons_report = cons_report.toJSON()
      return utils.sendJSONresponse(
         res,
         utils.Status.OK,
         utils.AppMessages.OPERATION_SUCCESSFUL,
         cons_report.length ? cons_report[0] : {},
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
const list = async (req, res) => {
   try {
      let pageSize = req.query.pageSize ? req.query.pageSize : 10
      let page = req.query.page ? req.query.page : 1
      let cons_report = {}
      let sum  = 0
      let unQualified = 0
      let qualified = 0
      let MG = 0
      let nMG = 0
      if (!req.query.start_date || req.query.start_date == '')
      {
         if(req.headers.user)
            cons_report = await Cons_report.where('cp_id',req.headers.user)
               // .where('status',1)
            .where('service_id',req.query.service_id)
            .orderBy('date', 'DESC')
            .fetchPage({
               pageSize: pageSize,
               page: page,
            })
         else
            cons_report = await Cons_report.where('service_id',req.query.service_id)
            .orderBy('date', 'DESC')
            .fetchPage({
               pageSize: pageSize,
               page: page,
            })
         if(req.query.service_id = 6){
            if(req.headers.user){
                  sum  = await Cons_report
                  .where('service_id',req.query.service_id)
                     // .where('status',1)
                  .where('cp_id',req.headers.user)
                  .query()
                  .sum('label_gross_revenue')
                  unQualified  = await Cons_report
                  .where('service_id',req.query.service_id)
                     // .where('status',1)
                  .where('cp_id',req.headers.user)
                  .where('label_name','UNQUALIFIED')
                  .query()
                  .sum('label_gross_revenue')
                  qualified  = await Cons_report
                  .where('service_id',req.query.service_id)
                     // .where('status',1)
                  .where('cp_id',req.headers.user)
                  .whereNot('label_name','UNQUALIFIED')
                  .query()
                  .sum('stream')
                  .sum('duration')
                  MG  = await Cons_report
                  .where('service_id',req.query.service_id)
                  .where('cp_id',req.headers.user)
                     // .where('status',1)
                  .where('type','MG')
                  .query()
                  .sum('label_gross_revenue')
                  .sum('label_revenue')
                  nMG  = await Cons_report
                  .where('service_id',req.query.service_id)
                  .where('cp_id',req.headers.user)
                     // .where('status',1)
                  .where('type','Non-MG')
                  .query()
                  .sum('label_gross_revenue')
                  .sum('label_revenue')
            }else
            {
               sum  = await Cons_report
               .where('service_id',req.query.service_id)
               .query()
               .sum('label_gross_revenue')
               unQualified  = await Cons_report
               .where('service_id',req.query.service_id)
               .where('label_name','UNQUALIFIED')
               .query()
               .sum('label_gross_revenue')
               qualified  = await Cons_report
               .where('service_id',req.query.service_id)
               .whereNot('label_name','UNQUALIFIED')
               .query()
               .sum('stream')
               .sum('duration')
               MG  = await Cons_report
               .where('service_id',req.query.service_id)
               .where('type','MG')
               .query()
               .sum('label_gross_revenue')
               .sum('label_revenue')
               nMG  = await Cons_report
               .where('service_id',req.query.service_id)
               .where('type','Non-MG')
               .query()
               .sum('label_gross_revenue')
               .sum('label_revenue')
            }
         }
      }
      else {
         if(req.headers.user)
         cons_report = await Cons_report
         .where('cp_id',req.headers.user)
            // .where('status',1)
         .where('service_id',req.query.service_id)
         .where('date', '>=', req.query.start_date)//req.query.start_date)
         .where('date', '<',  req.query.end_date)//req.query.end_date), //'2021-07-26T00:00:000Z'
         .orderBy('date', 'DESC')
         .fetchPage({
            pageSize: pageSize,
            page: page,
         })
         else
         cons_report = await Cons_report
         .where('service_id',req.query.service_id)
         .where('date', '>=', req.query.start_date) //req.query.start_date)
         .where('date', '<',  req.query.end_date) //req.query.end_date), //'2021-07-26T00:00:000Z'
         .orderBy('date', 'DESC')
         .fetchPage({
            pageSize: pageSize,
            page: page,
         })
         if(req.query.service_id = 6){
            if(req.headers.user){
               sum  = await Cons_report
               .where('service_id',req.query.service_id)
               .where('cp_id',req.headers.user)
                  // .where('status',1)
               .where('date', '>=', req.query.start_date)
               .where('date', '<',  req.query.end_date)
               .query()
               .sum('label_gross_revenue')
               unQualified  = await Cons_report
               .where('service_id',req.query.service_id)
               .where('cp_id',req.headers.user)
                  // .where('status',1)
               .where('date', '>=', req.query.start_date)
               .where('date', '<',  req.query.end_date)
               .where('label_name','UNQUALIFIED')
               .query()
               .sum('label_gross_revenue')
               qualified  = await Cons_report
               .where('service_id',req.query.service_id)
               .where('cp_id',req.headers.user)
                  // .where('status',1)
               .where('date', '>=', req.query.start_date)
               .where('date', '<',  req.query.end_date)
               .whereNot('label_name','UNQUALIFIED')
               .query()
               .sum('stream')
               .sum('duration')
               MG  = await Cons_report
               .where('service_id',req.query.service_id)
               .where('cp_id',req.headers.user)
                  // .where('status',1)
               .where('date', '>=', req.query.start_date)
               .where('date', '<',  req.query.end_date)
               .where('type','MG')
               .query()
               .sum('label_gross_revenue')
               .sum('label_revenue')
               nMG  = await Cons_report
               .where('service_id',req.query.service_id)
               .where('cp_id',req.headers.user)
                  // .where('status',1)
               .where('date', '>=', req.query.start_date)
               .where('date', '<',  req.query.end_date)
               .where('type','Non-MG')
               .query()
               .sum('label_gross_revenue')
               .sum('label_revenue')
            }
             else
            {
               sum  = await Cons_report
               .where('service_id',req.query.service_id)
               .where('date', '>=', req.query.start_date)
               .where('date', '<',  req.query.end_date)
               .query()
               .sum('label_gross_revenue')
               unQualified  = await Cons_report
               .where('service_id',req.query.service_id)
               .where('date', '>=', req.query.start_date)
               .where('date', '<',  req.query.end_date)
               .where('label_name','UNQUALIFIED')
               .query()
               .sum('label_gross_revenue')
               qualified  = await Cons_report
               .where('service_id',req.query.service_id)
               .where('date', '>=', req.query.start_date)
               .where('date', '<',  req.query.end_date)
               .whereNot('label_name','UNQUALIFIED')
               .query()
               .sum('stream')
               .sum('duration')
               MG  = await Cons_report
               .where('service_id',req.query.service_id)
               .where('date', '>=', req.query.start_date)
               .where('date', '<',  req.query.end_date)
               .where('type','MG')
               .query()
               .sum('label_gross_revenue')
               .sum('label_revenue')
               nMG  = await Cons_report
               .where('service_id',req.query.service_id)
               .where('date', '>=', req.query.start_date)
               .where('date', '<',  req.query.end_date)
               .where('type','Non-MG')
               .query()
               .sum('label_gross_revenue')
               .sum('label_revenue')
            }
         }
      }
      return utils.sendJSONresponse(
         res,
         utils.Status.OK,
         utils.AppMessages.OPERATION_SUCCESSFUL,
         { resp: cons_report, pagination: cons_report.pagination,sum:sum ,
            unQualified:unQualified,qualified:qualified, MG:MG,nMG:nMG},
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
const aDay = 24 * 60 * 60 * 1000;
function formatDate(date) {
   var d = new Date(date),
       month = '' + (d.getMonth() + 1),
       day = '' + d.getDate(),
       year = d.getFullYear();

   if (month.length < 2) 
       month = '0' + month;
   if (day.length < 2) 
       day = '0' + day;

   return [year, month, day].join('-');
}

const getRange = range => {
   ranges = [];
 
   //console.log("start", range.start, "end", range.end)
 
   for (var i = range.start.getTime(), end = range.end.getTime(); i <= end;) {
     var first = new Date(i), last = new Date(first.getFullYear(), first.getMonth() + 1, 0); // last day of the month
     ranges.push({
       start: formatDate(first),
       end: formatDate(last)
     })
     i = last.getTime() + aDay;
     // if (!confirm(formatDate(new Date(i)))) break
   }
   return ranges;
 }
 
 

const groupList = async (req, res) => {
   try {
      // let prev_day = new Date(); 
      // let prev_month = new Date(); 
      // let prev_three_month = new Date(); 

      let range = { // your range
         start: new Date(req.query.year || new Date().getFullYear(), 0, 1, 15, 0, 0, 0), // remember month is 0 based
         end: new Date(req.query.year || new Date().getFullYear(), req.query.year ? 11 : new Date().getMonth(), 1, 15, 0, 0, 0) // use 15:00 to help DST and Timzones yesterday
       };
       let rangeTotal = getRange(range)
       //console.log(rangeTotal)
       let result = []
       for(let i = 0;i<rangeTotal.length;i++)
       {
         let query = ""
         if(req.headers.user)
            query = "SELECT SUM(label_gross_revenue) AS grossrevenue,cons_report_data.service_id FROM cons_report_data WHERE DATE(`date`) BETWEEN '" + rangeTotal[i].start + "' AND '" + rangeTotal[i].end + `' AND cp_id = ${req.headers.user} GROUP BY service_id ORDER BY service_id ASC`;
         else
            query = "SELECT SUM(label_gross_revenue) AS grossrevenue,cons_report_data.service_id FROM cons_report_data WHERE DATE(`date`) BETWEEN '" + rangeTotal[i].start + "' AND '" + rangeTotal[i].end + "' GROUP BY service_id  ORDER BY service_id ASC"

         result[i] =  await bookshelf.knex.raw(query);
         result[i] =  result[i][0]
       }
      //  console.log()
      // prev_day.setDate(prev_day.getDate()-6);
      // prev_day = formatDate(prev_day)
      // prev_month.setMonth(prev_month.getMonth()-1);
      // prev_month = formatDate(prev_month)

      // prev_three_month.setMonth(prev_three_month.getMonth()-3);
      // prev_three_month = formatDate(prev_three_month)
      
      // console.log('previous prev_day',prev_day)
      // console.log('previous month',prev_month)  
      // console.log('previous prev_three_month',prev_three_month)
    
      // let cons_report = await Cons_report
      // .query(qb=> qb.groupBy('service_id'))
      // .fetchAll()
      
      // let rawSqlDay = "SELECT SUM(label_gross_revenue) AS grossrevenue,revenue_platform.cons_report_data.service_id FROM revenue_platform.cons_report_data WHERE DATE(`date`) = '" + prev_day + "' AND '" + formatDate(new Date()) + "' GROUP BY service_id";
      // let rawSqlMonth = "SELECT SUM(label_gross_revenue) AS grossrevenue,revenue_platform.cons_report_data.service_id FROM revenue_platform.cons_report_data WHERE DATE(`date`) BETWEEN '" + prev_month + "' AND '" + formatDate(new Date()) + "' GROUP BY service_id";
      // let rawSqlThreeMonth = "SELECT SUM(label_gross_revenue) AS grossrevenue,revenue_platform.cons_report_data.service_id FROM revenue_platform.cons_report_data WHERE DATE(`date`) BETWEEN '" + prev_three_month + "' AND '" + formatDate(new Date()) + "' GROUP BY service_id";

      // let day =  await bookshelf.knex.raw(rawSqlDay);
      // let month =  await bookshelf.knex.raw(rawSqlMonth);
      // let three =  await bookshelf.knex.raw(rawSqlThreeMonth);
     // .groupBy('service_id')
    //  .groupByRaw(`YEARWEEK(date, 1)`)
      return utils.sendJSONresponse(
         res,
         utils.Status.OK,
         utils.AppMessages.OPERATION_SUCCESSFUL,
         { result},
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

const groupListInvoice = async (req, res) => {
   try { 
      let pageSize = req.query.pageSize ? req.query.pageSize : 10
      let page = req.query.page ? (req.query.page-1) : 0
      if(!req.query.start_date)
         req.query.start_date = formatDate (new Date(new Date().getFullYear(), new Date().getMonth() - 3, 1, 0, 0, 0, 0))
      if(!req.query.end_date)
         req.query.end_date = formatDate(new Date())
      let query = "";
      let qType = ""; 
      let search = "";
      if(req.query.type=='ref'){
         if(req.query.Search && req.query.Search != ''){
            search= "AND parent_label_name LIKE '%"+req.query.Search+"%' ";
         }
         query = 
         "SELECT "+
         `(SELECT COUNT(distinct cp_id) FROM cons_report_data WHERE DATE BETWEEN '${req.query.start_date}' AND '${req.query.end_date}' AND service_id = ${req.query.service_id} ) AS rowCount, `+ 
         "SUM(label_gross_revenue) AS grossRevenue, "+
         "(SUM(label_gross_revenue)*labelServTable.consultant_share) AS labelRevenue, "+ 
         "labelServTable.consultant_share AS label_share, "+  /*For the purpose of references*/
         "cpTable.reference_id AS cp_id, "+
         "refTable.email AS cp_email, "+
         "refTable.name AS parent_label_name "+
         "FROM cons_report_data AS consTable "+
         "LEFT JOIN cp_profile AS cpTable ON cpTable.cp_id = consTable.cp_id "+
         "RIGHT JOIN reference AS refTable ON refTable.id = cpTable.reference_id "+
         "LEFT JOIN label_service AS labelServTable ON labelServTable.label_id = consTable.label_id AND labelServTable.service_id = "+req.query.service_id+
         " WHERE DATE(`date`) BETWEEN '" + req.query.start_date + "' AND '" + req.query.end_date + `' AND consTable.service_id = ${req.query.service_id} `+search+
         " GROUP BY cp_id"+
         `LIMIT ${pageSize} OFFSET ${page*pageSize}`;
  
      }
      else{
         if(req.query.Search && req.query.Search != ''){
            search= "AND parent_label_name LIKE '%"+req.query.Search+"%' ";
         }

         query = search+` AND consTable.type = '${req.query.type}' GROUP BY cp_id`;
         qType = ` AND type = '${req.query.type}'`
         if(req.query.type=='all') {
            query = ` GROUP BY cp_id`;
            qType = "";
         }
         
         query = 
         "SELECT SUM(label_gross_revenue) AS grossRevenue, "+
         `(SELECT COUNT(distinct cp_id) FROM cons_report_data WHERE DATE BETWEEN '${req.query.start_date}' AND '${req.query.end_date}'`+qType+` AND service_id = ${req.query.service_id} ) AS rowCount, `+
         "(SUM(label_gross_revenue)*labelServTable.label_share) AS labelRevenue, "+
         "consTable.cp_id, consTable.parent_label_name,labelServTable.label_share,cpTable.cp_email, "+
         "lblTable.mg_amount_pkr AS mg_amount_pkr "+
         "FROM cons_report_data AS consTable "+
         "LEFT JOIN cp_profile AS cpTable ON cpTable.cp_id=consTable.cp_id "+
         "LEFT JOIN label AS lblTable ON lblTable.label_id=consTable.label_id "+
         "LEFT JOIN label_service AS labelServTable ON labelServTable.label_id=consTable.label_id  AND labelServTable.service_id = "+req.query.service_id+
         " WHERE  DATE(`date`) BETWEEN '" + req.query.start_date + "' AND '" + req.query.end_date + `' AND consTable.service_id = ${req.query.service_id} `+query+
         // ` LIMIT ${(page-1)*pageSize}, ${pageSize}`
         ` LIMIT ${pageSize} OFFSET ${page*pageSize}`
      }
      
      // console.log('groupListInvoice query: ',query);
      let result =  await bookshelf.knex.raw(query);
      return utils.sendJSONresponse(res,utils.Status.OK,utils.AppMessages.OPERATION_SUCCESSFUL,{result}) 
   } catch (err) {
      return utils.sendJSONresponse(res,utils.Status.INTERNAL_SERVER_ERROR,err.message,{})
   }
}

const labelListInvoice = async (req, res) => {
   try { 
      if(!req.query.start_date)
         req.query.start_date = formatDate (new Date(new Date().getFullYear(), new Date().getMonth() - 3, 1, 0, 0, 0, 0))
      if(!req.query.end_date)
         req.query.end_date = formatDate(new Date())
      
      let query = "";
      let mgQuery ="";
      if(req.query.type=='ref'){
         query = 
         "SELECT "+ 
         "SUM(label_gross_revenue) AS grossRevenue, "+
         "(SUM(label_gross_revenue)*labelServTable.consultant_share) AS labelRevenue, "+ 
         "consTable.cp_id, "+ 
         "consTable.label_id, "+
         "consTable.label_name, "+
         "consTable.parent_label_name, "+
         "lblTable.start_date AS lbl_start_date, "+
         "lblTable.end_date AS lbl_end_date, "+
         "labelServTable.consultant_share AS label_share, "+
         "cpTable.cp_email "+
         "FROM cons_report_data AS consTable "+
         "LEFT JOIN cp_profile AS cpTable ON cpTable.cp_id = consTable.cp_id "+
         "LEFT JOIN label AS lblTable ON lblTable.label_id=consTable.label_id "+
         "LEFT JOIN label_service AS labelServTable ON labelServTable.label_id = consTable.label_id AND labelServTable.service_id = "+req.query.service_id+
         " WHERE  DATE(`date`) BETWEEN '" + req.query.start_date + "' AND '" + req.query.end_date + `' AND consTable.service_id = ${req.query.service_id} AND cpTable.reference_id = ${req.query.cp_id}`+
         " GROUP BY label_id;";
      }
      else{
         query = ` consTable.type = '${req.query.type}' AND consTable.cp_id = '${req.query.cp_id}' GROUP BY label_id`;
         if(req.query.type=='all')
            query = ` consTable.cp_id = '${req.query.cp_id}' GROUP BY label_id`;

         if (req.query.type=='MG')
            mgQuery = 
            "(SELECT SUM(label_revenue) FROM cons_report_data WHERE cp_id = "+req.query.cp_id+" AND type = "+`'${req.query.type}'`+") AS totalLabelRevenue,"+
            "(SELECT SUM(label_gross_revenue) FROM cons_report_data WHERE cp_id = "+req.query.cp_id+" AND type = "+`'${req.query.type}'`+") AS totalGrossRevenue,";
         
         query=
         "SELECT SUM(label_gross_revenue) AS grossRevenue,"+
         "(SUM(label_gross_revenue)*labelServTable.label_share) AS labelRevenue,"+mgQuery+
         "consTable.cp_id,consTable.label_id,consTable.label_name,consTable.parent_label_name,labelServTable.label_share,cpTable.cp_email, "+
         "lblTable.start_date AS lbl_start_date, "+
         "lblTable.end_date AS lbl_end_date, "+
         "lblTable.mg_amount_pkr AS mg_amount_pkr "+
         "FROM cons_report_data AS consTable "+
         "LEFT JOIN cp_profile AS cpTable ON cpTable.cp_id=consTable.cp_id "+
         "LEFT JOIN label AS lblTable ON lblTable.label_id=consTable.label_id "+
         "LEFT JOIN label_service AS labelServTable ON labelServTable.label_id=consTable.label_id AND labelServTable.service_id = "+req.query.service_id+
         " WHERE DATE(`date`) BETWEEN '" + req.query.start_date + "' AND '" + req.query.end_date + `' AND consTable.service_id = ${req.query.service_id} AND`+query;
         
      }
      
      let result =  await bookshelf.knex.raw(query);
      return utils.sendJSONresponse(res,utils.Status.OK,utils.AppMessages.OPERATION_SUCCESSFUL,{result},)
      
   } catch (err) {
      return utils.sendJSONresponse(res,utils.Status.INTERNAL_SERVER_ERROR,err.message,{},)
   }
}

const update = async (req, res) => {
   try {
      let data = await Cons_report.where('id', req.params.id).get()
      if (data.models.length) {
         data.models[0]
            .save(req.body, {
               method: 'update',
               patch: true,
            })
            .then((cons_report) => {
               return utils.sendJSONresponse(
                  res,
                  utils.Status.OK,
                  utils.AppMessages.OPERATION_SUCCESSFUL,
                  cons_report,
               )
            })
            .catch((err) => {
               return utils.sendJSONresponse(
                  res,
                  err.message == 'EmptyResponse'
                     ? utils.Status.OK
                     : utils.Status.INTERNAL_SERVER_ERROR,
                  err.message == 'EmptyResponse'
                     ? utils.AppMessages.DATA_NOT_FOUND
                     : err.message,
                  {},
               )
            })
      } else
         return utils.sendJSONresponse(
            res,
            utils.Status.OK,
            utils.AppMessages.DATA_NOT_FOUND,
            {},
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
async function destroy(req, res) {
   try {
      const cons_report = await new Cons_report({ id: req.params.id }).destroy()

      if (!cons_report)
         return utils.sendJSONresponse(
            res,
            utils.Status.NOT_FOUND,
            utils.AppMessages.DATA_NOT_FOUND,
            {},
         )

      return utils.sendJSONresponse(
         res,
         utils.Status.OK,
         utils.AppMessages.OPERATION_SUCCESSFUL,
         cons_report,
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
module.exports = {
   store: store,
   cons_report: cons_report,
   list: list,
   groupList:groupList,
   groupListInvoice:groupListInvoice,
   labelListInvoice:labelListInvoice,
   update: update,
   destroy: destroy,
}
