import { Data } from "../../helpers/api/modules/dashboard/types";

export type useIndexPageContextParam = {
  getDataRetrievalErrorHandler(getData: () => void): () => unknown;
};

export type Measure = "volume" | "revenue" | "payrolls";

export type CountryData = Data;
