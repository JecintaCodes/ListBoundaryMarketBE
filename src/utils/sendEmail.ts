import nodemailer from 'nodemailer';

const sendEmail = async (options: { email: string; subject: string; message: string }) => {
  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: "onyemaobijecintaugochi@gmail.com", // Added the dot here
      pass: "hdvdoihlfayneqnr", 
    },
  });

  const mailOptions = {
    from: `"Boundary Market" <onyemaobijecintaugochi@gmail.com>`, // Fixed the quotes here too
    to: options.email,
    subject: options.subject,
    text: options.message,
  };

  await transporter.sendMail(mailOptions);
};

export default sendEmail;

// import nodemailer from 'nodemailer';
// // import userModel from '../models/userModel.js';

// // const user = await userModel.find()
// const sendEmail = async (options: { email: string; subject: string; message: string }) => {
//   const transporter = nodemailer.createTransport({
//     service: 'gmail',
//     auth: {
//       user: "onyemaobijecintaugochi@gmailcom", // Your email
//       pass: "hdvdoihlfayneqnr", // Your Gmail App Password
//     },
//   });

//   const mailOptions = {
//     from: `Boundary Market <"onyemaobijecintaugochi@gmail.com">`,
//     to: options.email,
//     subject: options.subject,
//     text: options.message,
//   };

//   await transporter.sendMail(mailOptions);
// };

// export default sendEmail;