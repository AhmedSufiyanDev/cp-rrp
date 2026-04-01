// Created by atiq on 16-jan-2020.
'use strict'

module.exports.emailVerificationEmailTemplate = (
   name,
   emailVerificationLink,
) => {
   const baseUrl = process.env.Host
   const logo1 = `${baseUrl}/public/images/small.png`
   const logo = 'https://ibb.co/xzyzkQZ'
   const icon31 = `${baseUrl}/public/images/meduim.png`
   const icon3 = 'https://ibb.co/xzyzkQZ'
   const email = ''
   const website = ''
   const phone = '+1111111111'
   let html = `
  <!DOCTYPE html>
  <html lang="en">
  
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta http-equiv="X-UA-Compatible" content="ie=edge">
  <title>Document</title>
  <style type="text/css">
    body {
      padding-top: 0 !important;
      padding-bottom: 0 !important;
      padding-top: 0 !important;
      padding-bottom: 0 !important;
      margin: 0 !important;
      width: 100% !important;
      -webkit-text-size-adjust: 100% !important;
      -ms-text-size-adjust: 100% !important;
      -webkit-font-smoothing: antialiased !important;
    }

    a {
      color: #382F2E;
    }

    p,
    h1 {
      color: #382F2E;
      margin: 0;
    }

    p {
      text-align: left;
      color: #999999;
      font-size: 14px;
      font-weight: normal;
      line-height: 19px;
    }

    a.link2 {
      font-size: 16px;
      text-decoration: none;
      color: #ffffff;
    }

    h2 {
      text-align: left;
      color: #222222;
      font-size: 19px;
      font-weight: normal;
    }

    div,
    p,
    ul,
    h1 {
      margin: 0;
    }

    .bgBody {
      background: #ffffff;
    }

    .bgItem {
      background: #ffffff;
    }

    @media only screen and (max-width:480px) {

      table[class="MainContainer"],
      td[class="cell"] {
        width: 100% !important;
        height: auto !important;
      }

      td[class="specbundle"] {
        width: 100% !important;
        float: left !important;
        font-size: 13px !important;
        line-height: 17px !important;
        display: block !important;
        padding-bottom: 15px !important;
      }

      td[class="spechide"] {
        display: none !important;
      }
    }

    @media only screen and (max-width:540px) {

      table[class="MainContainer"],
      td[class="cell"] {
        width: 100% !important;
        height: auto !important;
      }

      td[class="specbundle"] {
        width: 100% !important;
        float: left !important;
        font-size: 13px !important;
        line-height: 17px !important;
        display: block !important;
        padding-bottom: 15px !important;
      }

      td[class="spechide"] {
        display: none !important;
      }

      .font {
        font-size: 18px !important;
        line-height: 22px !important;

      }

      .font1 {
        font-size: 18px !important;
        line-height: 22px !important;

      }
    }
  </style>

  <script type="colorScheme" class="swatch active">
    {
    "name":"Default",
    "bgBody":"ffffff",
    "link":"382F2E",
    "color":"999999",
    "bgItem":"ffffff",
    "title":"222222"
}
</script>

</head>

<body paddingwidth="0" paddingheight="0"
  style="padding-top: 0; padding-bottom: 0; padding-top: 0; padding-bottom: 0; background-repeat: repeat; width: 100% !important; -webkit-text-size-adjust: 100%; -ms-text-size-adjust: 100%; -webkit-font-smoothing: antialiased;"
  offset="0" toppadding="0" leftpadding="0">
  <table bgcolor="#ffffff" width="100%" border="0" cellspacing="0" cellpadding="0" class="tableContent" align="center"
    style='font-family:Helvetica, Arial,serif;'>
    <tbody>
      <tr>
        <td>
          <table width="600" border="0" cellspacing="0" cellpadding="0" align="center" bgcolor="#ffffff"
            class="MainContainer">
            <tbody>
              <tr>
                <td>
                  <table width="100%" border="0" cellspacing="0" cellpadding="0">
                    <tbody>
                      <tr>
                        <td valign="top" width="40">&nbsp;</td>
                        <td>
                          <table width="100%" border="0" cellspacing="0" cellpadding="0">
                            <tbody>
                              <tr>
                                <td height='75' class="spechide"></td>
                              </tr>
                              <tr>
                                <td class='movableContentContainer ' valign='top'>
                                  <div class="movableContent"
                                    style="border: 0px; padding-top: 0px; position: relative;">
                                    <table width="100%" border="0" cellspacing="0" cellpadding="0">
                                      <tbody>
                                        <tr>
                                          <td height="35"></td>
                                        </tr>
                                        <tr>
                                          <td>
                                            <table width="100%" border="0" cellspacing="0" cellpadding="0">
                                              <tbody>
                                                <tr>
                                                  <td valign="top" align="center" class="specbundle">
                                                    <div class="contentEditableContainer contentTextEditable">
                                                      <div class="contentEditable">
                                                        <a href="#">
                                                          <img
                                                            src="http://drive.google.com/uc?export=view&id=1hyvtPw-IoM2ylaCaPvzc7zm4AkBkzTWQ"
                                                            alt="">
                                                        </a>
                                                      </div>
                                                    </div>
                                                  </td>
                                                </tr>
                                              </tbody>
                                            </table>
                                          </td>
                                        </tr>
                                      </tbody>
                                    </table>
                                  </div>
                                  <div class="movableContent"
                                    style="border: 0px; padding-top: 0px; position: relative;">
                                    <table width="100%" border="0" cellspacing="0" cellpadding="0" align="center">
                                      <tr>
                                        <td align='left'>
                                          <div class="contentEditableContainer contentTextEditable">
                                            <div class="contentEditable" align='center'>
                                              <h2>Hi ${name}</h2>
                                            </div>
                                          </div>
                                        </td>
                                      </tr>
                                      <tr>
                                        <td height='15'> </td>
                                      </tr>
                                      <tr>
                                        <td align='left'>
                                          <div class="contentEditableContainer contentTextEditable">
                                            <div class="contentEditable" align='center'>
                                              <p>
                                                welcome to  please verify your email to active your account.
                                                <br>
                                                <br>
                                                Cheers,
                                                <br>
                                                <span style='color:#222222;'> Bank</span>
                                              </p>
                                            </div>
                                          </div>
                                        </td>
                                      </tr>

                                      <tr>
                                        <td height='55'></td>
                                      </tr>

                                      <tr>
                                        <td align='center'>
                                          <table>
                                            <tr>
                                              <td align='center' bgcolor='#02a9ff'
                                                style='background:#02a9ff; padding:15px 18px;-webkit-border-radius: 4px; -moz-border-radius: 4px; border-radius: 4px;'>
                                                <div class="contentEditableContainer contentTextEditable">
                                                  <div class="contentEditable" align='center'>
                                                    <a target='_blank' href='${emailVerificationLink}' class='link2'
                                                      style='color:#ffffff;'>Activate your Account</a>
                                                  </div>
                                                </div>
                                              </td>
                                            </tr>
                                          </table>
                                        </td>
                                      </tr>
                                      <tr>
                                        <td height='20'></td>
                                      </tr>
                                    </table>
                                  </div>
                                  <div class="movableContent"
                                    style="border: 0px; padding-top: 0px; position: relative;">
                                    <table width="100%" border="0" cellspacing="0" cellpadding="0">
                                      <tbody>
                                        <tr>
                                          <td style='border-bottom:1px solid #DDDDDD;'></td>
                                        </tr>
                                        <tr>
                                          <td height='25'></td>
                                        </tr>
                                        <tr>
                                          <td>
                                            <table width="100%" border="0" cellspacing="0" cellpadding="0">
                                              <tbody>
                                                <tr>
                                                  <td valign="top" class="specbundle">
                                                    <div class="contentEditableContainer contentTextEditable">
                                                      <div class="contentEditable" align='center'>
                                                        <p
                                                          style='text-align:left;color:#999;font-size:12px;font-weight:normal;line-height:20px;'>
                                                          21 Victoria Road STOCKPORT
                                                          SK83 4UW
                                                        </p>
                                                      </div>
                                                    </div>
                                                  </td>
                                                  <td valign="top" class="specbundle">
                                                    <table width="100%" border="0" cellspacing="0" cellpadding="0">
                                                      <tbody>
                                                        <tr>
                                                          <td valign='top' width='20'>
                                                            <div
                                                              class="contentEditableContainer contentFacebookEditable">
                                                              <div class="contentEditable">
                                                                <a target='_blank' href="#">
                                                                  <img
                                                                    src="http://drive.google.com/uc?export=view&id=1CFbppC9UDtp1X91itobCXgApx1ceCic7"
                                                                    alt="linkedin">
                                                                </a>
                                                              </div>
                                                            </div>
                                                          </td>
                                                          <td valign='top' width='20'>
                                                            <div
                                                              class="contentEditableContainer contentTwitterEditable">
                                                              <div class="contentEditable">
                                                                <a target='_blank' href="#">
                                                                  <img
                                                                    src="http://drive.google.com/uc?export=view&id=14CGL8xGN8137pVx0UFuDdcuu6tX-NPxL"
                                                                    alt="twitter">
                                                                </a>
                                                              </div>
                                                            </div>
                                                          </td>
                                                          <td valign='top' width='20'>
                                                            <div
                                                              class="contentEditableContainer contentTwitterEditable">
                                                              <div class="contentEditable">
                                                                <a target='_blank' href="#">
                                                                  <img
                                                                    src="http://drive.google.com/uc?export=view&id=1zgj9F1p7SX5-WQSz0YrOe23t1foCO2FJ"
                                                                    alt="facebook">
                                                                </a>
                                                              </div>
                                                            </div>
                                                          </td>
                                                        </tr>
                                                      </tbody>
                                                    </table>
                                                  </td>
                                                </tr>
                                              </tbody>
                                            </table>
                                          </td>
                                        </tr>
                                      </tbody>
                                    </table>
                                  </div>
                                </td>
                              </tr>
                            </tbody>
                          </table>
                        </td>
                        <td valign="top" width="40">&nbsp;</td>
                      </tr>
                    </tbody>
                  </table>
                </td>
              </tr>
            </tbody>
          </table>
          </body>
          </html>     
`

   return html
}
