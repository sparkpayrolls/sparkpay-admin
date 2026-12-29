import { configureStore } from "@reduxjs/toolkit";
import { render, screen } from "@testing-library/react";
import { Provider } from "react-redux";
import { usePageContextData } from "./use-page-context-data.hook";

const getData = jest.fn();
beforeEach(() => {
  getData.mockResolvedValue(undefined);
});

const Page = ({
  initialParams,
}: {
  initialParams: Record<string, unknown>;
}) => {
  const { params } = usePageContextData({
    getData,
    initialParams,
    stateKey: "payrolls",
  });

  return <p>{JSON.stringify(params)}</p>;
};
const open = async (
  address: string,
  initialParams: Record<string, unknown>
) => {
  window.history.pushState({}, "", address);
  render(
    <Provider store={configureStore({ reducer: { payrolls: () => ({}) } })}>
      <Page initialParams={initialParams} />
    </Provider>
  );

  return JSON.parse((await screen.findByText(/^\{/)).textContent || "");
};

it.each([
  ["/payrolls", { page: 0, status: [] }, { page: 0, status: [] }],
  ["/payrolls?status=paused", { status: [] }, { status: ["paused"] }],
  [
    "/x?status=pending&status=processing",
    { status: [] },
    { status: ["pending", "processing"] },
  ],
  ["/users?status=paused", { page: 0 }, { page: 0 }],
])("opens %s with the right filter", async (address, initial, expected) => {
  expect(await open(address, initial)).toEqual(expected);
  expect(getData).toHaveBeenLastCalledWith(expect.anything(), expected);
});
