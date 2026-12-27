import { AxiosInstance } from "axios";
import { HrPlansModule } from "../hr-plans/hr-plans.module";
import { HrChargesModule } from "./hr-charges.module";

it("sends the coming price that is taken back in the body", async () => {
  const http = { delete: jest.fn().mockResolvedValue({ data: {} }) };
  const axios = http as unknown as AxiosInstance;
  const next = {
    priceModel: "flat" as const,
    amountKobo: 40000,
    from: "2027-01-31T23:00:00.000Z",
  };
  await new HrChargesModule(axios).takeBackAddonPrice("c1", "a1", next);
  await new HrPlansModule(axios).takeBackPrice("c1", "s1", next);

  expect(http.delete.mock.calls).toEqual([
    ["/app-admin/companies/c1/hr-addons/a1/price", { data: { next } }],
    ["/app-admin/companies/c1/hr-plan/s1/price", { data: { next } }],
  ]);
});
