/**
 * Dummy function to simulate sending a WhatsApp/SMS order confirmation.
 * In a real application, this would integrate with Twilio, MessageBird, etc.
 */
const sendConfirmation = (orderId, phoneNumber, status) => {
  console.log("-------------------------------------------");
  console.log(
    `[COMMUNICATION MOCK] Sending notification for Order ID: ${orderId}`
  );
  console.log(`To: ${phoneNumber}`);
  console.log(
    `Message: Your order #${orderId} has been updated to status: ${status}.`
  );
  console.log("-------------------------------------------");
};

module.exports = { sendConfirmation };
