const Invoice = require('../model')
const utils = require('../../../helper/utils')
const Email = require('../../../helper/email')
const bookshelf = require('./../../../bookshelf')
const store = async (req, res) => {
   try {
      let i = 0
      let length = req.body.length
      let newIgnore = []
      for (i; i < length; i++) {
         let ignore = []
        // let html = req.body[i].html
         delete req.body[i].html
         delete req.body[i].label
         let query = "SELECT * FROM invoice WHERE (start_date BETWEEN '" + req.body[i].start_date + "' AND '" + req.body[i].end_date + "') AND cp_id = " + req.body[i].cp_id;
         let invoice = await bookshelf.knex.raw(query)

         // let invoice = await Invoice.where('cp_id', req.body[i].cp_id)
         //    .where('start_date', '>=', req.body[i].start_date)
         //    .where('end_date', '<=', req.body[i].end_date)
         //    .get()
         // invoice = invoice.toJSON()
         invoice = invoice[0]

         if(!invoice.length){
            await new Invoice(req.body[i]).save()
         }

         let parsedLblArr=JSON.parse(req.body[i].label_array)

         req.body[i].label_array = JSON.parse(req.body[i].label_array)
         for (let k = 0; k < invoice.length; k++) {
            let newInvoice
            if (invoice[k] && invoice[k].label_array) {
            //  invoice[k].label_array = JSON.parse(invoice[k].label_array)
               newInvoice = JSON.parse(invoice[k].label_array)
               invoice[k].label_array = newInvoice
            }
            if (invoice[k] && invoice[k].label_array && newInvoice.length) {
               let count = 0
               for (let j = 0; j < newInvoice.length; j++) {

                  // console.log("req.body[i].label_array",req.body[i].label_array,parsedLblArr,);
                  // console.log("invoice.label_array",invoice.label_array);
                  let find = parsedLblArr.findIndex(label => (label.label_id == newInvoice[j].label_id))
                  if (find > -1) {
                     ignore.push(parsedLblArr[find])
                     count++
                  }
                  if (j == newInvoice.length - 1 && count == 0) {
                     req.body[i].label_array = JSON.stringify(req.body[i].label_array)
                     await new Invoice(req.body[i]).save()
                     // Email.sendMail(req.body[i].email, 'Revenue Report', html)
                  }
               }
            } else {
               // req.body[i].label_array = JSON.stringify(req.body[i].label_array)
               
               req.body[i].label_array = JSON.stringify(parsedLblArr.label_array)
               await new Invoice(req.body[i]).save()
               // Email.sendMail(req.body[i].email, 'Revenue Report', html)
            } 
         }

         if (ignore.length)
            newIgnore.push({ [req.body[i].cp_id]: ignore })
         if (i == length - 1) {
            const html=`
               <html><body>
               <h2>Dear Finance</h2>
               <p>Invoice has been generated for internal approval from ${req.body[0].start_date} to ${req.body[0].end_date} .</p>
               <p> For furthuer details please visit <a target="1" href="https://cpreports.rockvillegroup.com/"> CP-Revenue Portal</a></p>
               <br/> <br/> <br/>
               <p> Regards:</p>
               <p>Rockville Technologies (Pvt) Ltd<br/>Rockville Building, Plot 67 & 82<br/>
                  Business Square, Gulberg Greens, Islamabad<br/>Phone No: 051- 8438284<br/>NTN: 1887271-9 <br/>
               </p>
               </body>
            </html>`;
            Email.sendMail(["naeem.ali@rockvillegroup.com","haseeb@rockvillegroup.com","nauman.amjad@rockvillegroup.com","hamza.yaqoob@rockvillegroup.com","zohaib.ahmed@rockvillegroup.com"], ["hassan.danial@rockvillegroup.com"], 'Invoice generated for internal Approval',html );
            // Email.sendMail(["hassan.danial@rockvillegroup.com","nauman.amjad@rockvillegroup.com"], [], 'Invoice generated for internal Approval',html );
            return utils.sendJSONresponse(
               res,
               utils.Status.CREATED,
               utils.AppMessages.OPERATION_SUCCESSFUL,
               newIgnore,
            );
         }

      }
   } catch
      (err) {
      console.log(err)
      return utils.sendJSONresponse(
         res,
         utils.Status.INTERNAL_SERVER_ERROR,
         err.message,
         {},
      )
   }
}

const invoice = async (req, res) => {
   try {
      let invoice = await Invoice.where('id', req.params.id).get()
      invoice = invoice.toJSON()
      return utils.sendJSONresponse(
         res,
         utils.Status.OK,
         utils.AppMessages.OPERATION_SUCCESSFUL,
         invoice.length ? invoice[0] : {},
      )
   } catch (err) {
      return utils.sendJSONresponse(
         res,
         err.message == 'EmptyResponse'
            ? utils.Status.OK
            : utils.Status.INTERNAL_SERVER_ERROR,
         err.message == 'EmptyResponse'
            ? utils.AppMessages.DATA_NOT_FOUND
            : err.message,
         [],
      )
   }
}
const list = async (req, res) => {
   try {
      let pageSize = req.query.pageSize ? req.query.pageSize : 100
      let page = req.query.page ? req.query.page : 1
      let invoice = {}
      if (!req.query.search || req.query.search == '') {
         if (req.headers.user)
            invoice = await Invoice
               .where('cp_id', req.headers.user)
               .where('start_date', '>=', req.query.start_date)
               .where('service_id', req.query.service_id)
               .where('end_date', '<=', req.query.end_date)
               .orderBy('id', 'DESC')
               .fetchPage({
                  pageSize: pageSize,
                  page: page,
               })
         else if (req.query.cp_id)
            invoice = await Invoice
               .where('cp_id', req.query.cp_id)
               .where('start_date', '>=', req.query.start_date)
               .where('service_id', req.query.service_id)
               .where('end_date', '<=', req.query.end_date)
               .orderBy('id', 'DESC')
               .fetchPage({
                  pageSize: pageSize,
                  page: page,
               })
         else
            invoice = await Invoice
               .where('start_date', '>=', req.query.start_date)
               .where('end_date', '<=', req.query.end_date)
               .where('service_id', req.query.service_id)
               .orderBy('id', 'DESC')
               .fetchPage({
                  pageSize: pageSize,
                  page: page,
               })
      } else {
         if (req.headers.user)
            invoice = await Invoice.where((res) =>
               res
                  .where('cp_id', req.headers.user)
                  .where('service_id', req.query.service_id)
                  .where('start_date', '>=', req.query.start_date)
                  .where('end_date', '<=', req.query.end_date)
                  .where('cp_name', 'like', `%${req.query.search || ''}%`),
            ).orderBy('id', 'DESC')
            .fetchPage({
               pageSize: pageSize,
               page: page,
            })
         else
            invoice = await Invoice.where((res) =>
               res
                  .where('service_id', req.query.service_id)
                  .where('start_date', '>=', req.query.start_date)
                  .where('end_date', '<=', req.query.end_date)
                  .where('cp_name', 'like', `%${req.query.search || ''}%`),
            ).orderBy('id', 'DESC').fetchPage({
               pageSize: pageSize,
               page: page,
            })
      }
      return utils.sendJSONresponse(
         res,
         utils.Status.OK,
         utils.AppMessages.OPERATION_SUCCESSFUL,
         { resp: invoice, pagination: invoice.pagination },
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
const checkEmail = async (email,email1,html,status,subject)=>{
   let businessEmail = ["haseeb@rockvillegroup.com","nauman.amjad@rockvillegroup.com","hamza.yaqoob@rockvillegroup.com","zohaib.ahmed@rockvillegroup.com"];
   let financeEmail = ["haseeb@rockvillegroup.com","nauman.amjad@rockvillegroup.com","hamza.yaqoob@rockvillegroup.com","zohaib.ahmed@rockvillegroup.com","naeem.ali@rockvillegroup.com"];
   let cc = ["hassan.danial@rockvillegroup.com"];

   if (email && email != ''){
      let invEmail = [email]
      let ccInv = ["haseeb@rockvillegroup.com","hassan.danial@rockvillegroup.com","nauman.amjad@rockvillegroup.com","hamza.yaqoob@rockvillegroup.com","zohaib.ahmed@rockvillegroup.com"]
      await Email.sendMail(invEmail, ccInv, subject, html)
   }
   if (email1 && email1 != ''){
      let invEmail = [email1]
      let ccInv = ["haseeb@rockvillegroup.com","hassan.danial@rockvillegroup.com","nauman.amjad@rockvillegroup.com","hamza.yaqoob@rockvillegroup.com","zohaib.ahmed@rockvillegroup.com"]
      await Email.sendMail(invEmail, ccInv, subject, html)
   }
   switch(status) {
      case 2:
         await Email.sendMail(businessEmail, cc, subject, html)//business
         break;
      case 3:
         await Email.sendMail(businessEmail, cc, subject, html)//business
         break;
      case 5:
         await Email.sendMail(financeEmail, cc, subject, html)//finance
         break;
      case 7:
         await Email.sendMail(businessEmail, cc, subject, html)//business
      case 8:
         await Email.sendMail(businessEmail, cc, subject, html)//business
         break;
      case 9:
         await Email.sendMail(businessEmail, cc, subject, html)//business
         break;
      case 10:
         await Email.sendMail(businessEmail, cc, subject, html)//business
         break;
      default:
      // code block
   }
}
const update = async (req, res) => {
   try {
      checkEmail(req.body.email , req.body.email1 , req.body.html,req.body.status,req.body.subject)
      delete req.body.html
      delete req.body.subject
      let data = await Invoice.where('id', req.params.id).get();
      if (data.models.length) {
         if (req.files){
            if (req.files.deposit_slip)
               req.body.deposit_slip = req.files.deposit_slip[0].filename;
            else{
               if (req.body.status == 11)
                  req.body.status = 4;
               req.body.invoice_slip = req.files.file[0].filename;
            }
         }
         data.models[0]
            .save(req.body, {
               method: 'update',
               patch: true,
            })
            .then((invoice) => {
               return utils.sendJSONresponse(
                  res,
                  utils.Status.OK,
                  utils.AppMessages.OPERATION_SUCCESSFUL,
                  invoice,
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
            utils.Status.INTERNAL_SERVER_ERROR,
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
      const invoice = await new Invoice({ id: req.params.id }).destroy()

      if (!invoice)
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
         invoice,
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
   invoice: invoice,
   list: list,
   update: update,
   destroy: destroy,
}
