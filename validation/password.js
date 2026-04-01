const Validator = require('validator');
const isEmpty = require('./is-empty');

module.exports = function validatePasswordInput(data) {
    let errors = {};
    data.oldPassword = !isEmpty(data.oldPassword) ? data.oldPassword : '';
    data.newPassword = !isEmpty(data.newPassword) ? data.newPassword : '';

    if(!Validator.isLength(data.oldPassword, {min: 6, max: 30})) {
        errors.oldPassword = 'oldPassword must have 6 chars';
    }

    if(Validator.isEmpty(data.oldPassword)) {
        errors.oldPassword = 'oldPassword is required';
    }

    if(!Validator.isLength(data.newPassword, {min: 6, max: 30})) {
        errors.newPassword = 'newPassword must have 6 chars';
    }

    if(Validator.isEmpty(data.newPassword)) {
        errors.newPassword = 'newPassword is required';
    }

    return {
        errors,
        isValid: isEmpty(errors)
    }
}