// Email Worker: forwards incoming mail to several destinations.
// Email Routing rules in the dashboard accept a single destination, so
// addresses that need more than one recipient (sales@) are routed here.
//
// Every destination must be a verified address in Email Routing
// (Email Service > Email Routing > Destination addresses).
//
// Optional var: FORWARD_TO (comma-separated) overrides the default list.

const DEFAULT_FORWARD_TO = ["edgardo.krause@gmail.com", "arreaza.cesara@gmail.com"];

export default {
  async email(message, env) {
    const destinations = env.FORWARD_TO
      ? env.FORWARD_TO.split(",").map((s) => s.trim()).filter(Boolean)
      : DEFAULT_FORWARD_TO;

    let delivered = 0;
    for (const to of destinations) {
      try {
        await message.forward(to);
        delivered += 1;
      } catch (err) {
        console.error(`Forward to ${to} failed:`, err && err.message ? err.message : err);
      }
    }

    // Bounce only when nobody received it, so the sender finds out.
    if (delivered === 0) {
      message.setReject("Message could not be delivered");
    }
  },
};
