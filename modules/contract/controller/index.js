const Contract = require('../model')
const utils = require('../../../helper/utils')
const store = async (req, res) => {
   try {
      req.body.created_by= req.user.id;
      if (req.files) {
         if (req.files['cont_sig_doc'].length && req.files['cont_sig_doc'])
            req.body.cont_sig_doc = req.files['cont_sig_doc'][0].path
         if (req.files['rights_letter_doc'].length && req.files['rights_letter_doc'])
            req.body.rights_letter_doc = req.files['rights_letter_doc'][0].path
      }
      let contract = await new Contract(req.body).save()
      return utils.sendJSONresponse(
         res,
         utils.Status.CREATED,
         utils.AppMessages.OPERATION_SUCCESSFUL,
         contract,
      )
      // let contractData = await Contract.where('cp_profile_id', req.body.cp_profile_id).get();
      // let method = {
      //    method: 'update',
      //    patch: true,
      // }
      // if (!contractData.models.length) {
      //    method = { method: 'insert' };
      //    contractData.models[0] = new Contract;
      // }
      // contractData.models[0]
      // .save(req.body, method)
      // .then((contract) => {
      //    // let contract = await new Contract(req.body).save()
      //    return utils.sendJSONresponse(
      //       res,
      //       utils.Status.CREATED,
      //       utils.AppMessages.OPERATION_SUCCESSFUL,
      //       contract,
      //    )
      // })
   } catch (err) {
      return utils.sendJSONresponse(
         res,
         utils.Status.INTERNAL_SERVER_ERROR,
         err.message,
         {},
      )
   }
}
const contract = async (req, res) => {
   try {
      let contract = await Contract.where('id', req.params.id).get()
      contract = contract.toJSON()
      return utils.sendJSONresponse(
         res,
         utils.Status.OK,
         utils.AppMessages.OPERATION_SUCCESSFUL,
         contract.length ? contract[0] : {},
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

const contract_by_cp = async (req, res) => {
   try {
      let pageSize = req.query.pageSize ? req.query.pageSize : 10
      let page = req.query.page ? req.query.page : 1
      let contract = {};
      contract = await Contract.where('cp_profile_id', req.params.id)
      .orderBy('id', 'DESC')
      .fetchPage({
         pageSize: pageSize,
         page: page,
      })
      return utils.sendJSONresponse(
         res,
         utils.Status.OK,
         utils.AppMessages.OPERATION_SUCCESSFUL,
         { resp: contract, pagination: contract.pagination }
         // contract.length ? contract[0] : {},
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
      let pageSize = req.query.pageSize ? req.query.pageSize : 10
      let page = req.query.page ? req.query.page : 1
      let contract = {}
      if (!req.query.search || req.query.search == '')
         contract = await new Contract().fetchPage({
            pageSize: pageSize,
            page: page,
            withRelated: ['cp'],
         })
      else
         contract = await Contract.where((res) =>
            res
               .where('account_no', 'like', `%${req.query.search || ''}%`)
               .orWhere('account_title', 'like', `%${req.query.search || ''}%`)
               .orWhere('branch_code', 'like', `%${req.query.search || ''}%`)
               .orWhere(
                  'branch_address',
                  'like',
                  `%${req.query.search || ''}%`,
               ),
         ).orderBy('id', 'DESC').fetchPage({
            pageSize: pageSize,
            page: page,
            withRelated: ['cp'],
         })

      return utils.sendJSONresponse(
         res,
         utils.Status.OK,
         utils.AppMessages.OPERATION_SUCCESSFUL,
         { resp: contract, pagination: contract.pagination },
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

const update = async (req, res) => {
   try {
      if (req.files) {
         if (req.files['cont_sig_doc'])
            req.body.cont_sig_doc = req.files['cont_sig_doc'][0].path
         else
            delete req.body.cont_sig_doc;

         if (req.files['rights_letter_doc'])
            req.body.rights_letter_doc = req.files['rights_letter_doc'][0].path
         else
            delete req.body.rights_letter_doc;
      }
      let data = await Contract.where('id', req.body.id).andWhere('cp_profile_id', req.params.id).get();
      delete req.body.id;
      if (data.models.length) {
         data.models[0]
            .save(req.body, {
               method: 'update',
               patch: true,
            })
            .then((contract) => {
               return utils.sendJSONresponse(
                  res,
                  utils.Status.OK,
                  utils.AppMessages.OPERATION_SUCCESSFUL,
                  contract,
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
      const contract = await new Contract({ id: req.params.id }).destroy()

      if (!contract)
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
         contract,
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
   contract: contract,
   contract_by_cp: contract_by_cp,
   list: list,
   update: update,
   destroy: destroy,
}
