const nodemailer = require('nodemailer')
const auth = require('../middleware/auth')
const transporter = nodemailer.createTransport({
   service: 'gmail',
   type: 'SMTP',
   host: 'smtp.gmail.com',
   port: 465,
   secure: true,
   auth: {
      user: 'no.reply.cpreports@gmail.com',
      pass: 'opyznxqprmdtfrbb', /** App Password */
   },
})

function sendMail(to, cc, subject, html) {
  // console.log('id:' + auth.user + '' + auth.pass)
   const mailOptions = {
      from: 'email',
      to: to,
      cc: cc,
      subject: subject,
      html: html,
   }

   transporter.sendMail(mailOptions, (error, info) => {
      if (error) {
         return console.log(error)
      }
      console.log('Recipient Email: %s', mailOptions.to);
      console.log('CC Email: %s', mailOptions.cc);
      console.log('Message sent: %s', info.messageId)
      console.log('Preview URL: %s', nodemailer.getTestMessageUrl(info))
   })
}
//sendMail('r.atiq777@gmail.com', 'Test', 'Welcome')
module.exports = {
   sendMail: sendMail,
}
