import DefaultController from "./defaultController";

class StripeController {
  static getStripePricingPlans() {
    return DefaultController.get("/api/subscription/plans");
  }
  static createCheckoutSession(data: any) {
    return DefaultController.post("/api/subscription/checkout", data);
  }
  static manageSubscription(data: any) {
    return DefaultController.post("/api/subscription/billing-portal", data);
  }
  static cancelAutoRenewal(data: any) {
    return DefaultController.post(
      "/api/subscription/cancel-auto-renewal",
      data
    );
  }
}
export default StripeController;
