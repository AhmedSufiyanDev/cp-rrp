// const mongoose = require('mongoose')
// const ChatSchema = mongoose.Schema(
//    {
//       thread: {
//          type: String,
//          uniqe: true,
//       },
//       sender_id: {
//          type: mongoose.Schema.Types.ObjectId,
//          ref: 'User',
//       },
//       receiver_id: {
//          type: mongoose.Schema.Types.ObjectId,
//          ref: 'User',
//       },
//       history: {
//          type: Array,
//       },
//    },
//    {
//       timestamps: true,
//       versionKey: false,
//       strict: false,
//    },
// )
// //JOI VALIDATION
// // function validateChat(chat) {
// //    const schema = Joi.object().keys({
// //       sender_id: Joi.string().required(),
// //       receiver_id: Joi.string().required(),
// //       message: Joi.string().required(),
// //    })

// //    return Joi.validate(chat, schema, {
// //       abortEarly: false,
// //    })
// // }
// const Chat = mongoose.model('Chat', ChatSchema)

// exports.Chat = Chat
// //exports.validateChat = validateChat
