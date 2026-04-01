const Validator = require("validator");
const isEmpty = require("./is-empty");
const Cp = require('../modules/cp_profile/model')
const {Label,LabelStore}  = require('../modules/label/model')
module.exports =async function validateLabelInput(labelData) {
  let errors = {};

  if (!labelData.cp_id) {
      errors.cp_id = "CP-ID is required";
  }
  else{
    let cpDataCount = await Cp.where('cp_id', labelData.cp_id.trim()).count();  
    if(cpDataCount<=0){
      errors.cp_id = "Invalid CP-ID";
    }
  }
  if (!labelData.acquisition) {
      errors.acquisition = "Acquisition is required";
  }
  if (!labelData.title) {
      errors.title = "Title is required";
  }
  else{
    let isExist = await Label.where('title', labelData.title).where('cp_id', labelData.cp_id.trim()).count();
    if(isExist>0){
      errors.title = "Title should be unique";
    }
  }
  if (!labelData.description) {
      errors.description = "Description is required";
  }
  if (!labelData.label_category) {
      errors.label_category = "Label Category is required";
  } 
  return {
    errors,
    isValid: isEmpty(errors)
  };
};
