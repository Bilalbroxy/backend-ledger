require('dotenv').config();
const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    type: 'OAuth2',
    user: process.env.EMAIL_USER,
    clientId: process.env.CLIENT_ID,
    clientSecret: process.env.CLIENT_SECRET,
    refreshToken: process.env.REFRESH_TOKEN,
  },
});

// Verify the connection configuration
transporter.verify((error, success) => {
  if (error) {
    console.error('Error connecting to email server:', error);
  } else {
    console.log('Email server is ready to send messages');
  }
});



// Function to send email

const sendEmail = async (to, subject, text, html) => {
  try {
    const info = await transporter.sendMail({
      from: `"Backend ledger" <${process.env.EMAIL_USER}>`, // sender address
      to, // list of receivers
      subject, // Subject line
      text, // plain text body
      html, // html body
    });

    console.log('Message sent: %s', info.messageId);
    console.log('Preview URL: %s', nodemailer.getTestMessageUrl(info));
  } catch (error) {
    console.error('Error sending email:', error);
  }
};


async function sendRegistrationEmail(userEmail, name){
    const subject = "welcome to backend ledger!";
    const text = `hello ${name}, \n\n thanq for registering at backend ledger.we 're exited to have you  on board , \n\n best regards ,\n the backend ledger team`;
    const html = `<p> hello ${name},<p><p> thanq for registering at backend ledger we 're exited to have you  on board , <p><p> best regards ,<br> the backend ledger team</p>`;

    await sendEmail(userEmail, subject, text, html);
}

async function sendtransactionEmail(userEmail, name, amount, toAccount){
    const subject = "Transaction sucessfully";
    const text = `hello ${name}, \n\n your transaction of ${amount} to account ${toAccount} was sucessfull. \n\n best regards ,\n the backend ledger team`;
    const html = `<p> hello ${name},<p><p> your transaction of $${amount} to account ${toAccount}  was sucessfull . <p><p> best regards ,<br> the backend ledger team</p>`;

    await sendEmail(userEmail, subject, text, html);
}

async function sendtransactionFailureEmail(userEmail, name, amount, toAccount){
    const subject = "Transaction sucessfully";
    const text = `hello ${name}, \n\n your transaction of ${amount} to account ${toAccount} was failed. \n\n best regards ,\n the backend ledger team`;
    const html = `<p> hello ${name},<p><p> your transaction of $${amount} to account ${toAccount}  was failed . <p><p> best regards ,<br> the backend ledger team</p>`;

    await sendEmail(userEmail, subject, text, html);
}

module.exports = {
    sendRegistrationEmail,
    sendtransactionEmail,
    sendtransactionFailureEmail
};