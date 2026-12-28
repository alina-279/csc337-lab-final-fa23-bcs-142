import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { BookingForm } from "@/components/booking-form";
import { BookingList } from "@/components/booking-list";

const meta = { page: 1, limit: 100, total: 1, totalPages: 1 };
const resource = { id: "r1", name: "Oscilloscope", totalUnits: 2, availableUnits: 2 };
const conflict = "Not enough units left. Only 2 units are free.";

const reply = (status: number, body: unknown) =>
  ({ ok: status < 400, status, json: async () => body }) as Response;

let answerPost: (res: Response) => void;
const fetchMock = jest.fn((url: string, init?: RequestInit): Promise<Response> => {
  if (init?.method === "POST") return new Promise((resolve) => (answerPost = resolve));
  if (url.startsWith("/api/resources")) return Promise.resolve(reply(200, { data: [resource], meta }));
  return Promise.resolve(reply(200, { data: [], meta }));
});

const posts = () => fetchMock.mock.calls.filter(([, init]) => init?.method === "POST");

beforeEach(() => {
  fetchMock.mockClear();
  global.fetch = fetchMock as unknown as typeof fetch;
  render(
    <QueryClientProvider client={new QueryClient()}>
      <BookingForm />
      <BookingList />
    </QueryClientProvider>,
  );
});

describe("BookingForm", () => {
  it("shows validation messages for empty input and sends nothing", async () => {
    await userEvent.click(screen.getByRole("button", { name: "Book equipment" }));

    expect(screen.getByText("Choose a piece of equipment.")).toBeInTheDocument();
    expect(screen.getByText("Choose a start time.")).toBeInTheDocument();
    expect(screen.getByText("Choose a return time.")).toBeInTheDocument();
    expect(posts()).toHaveLength(0);
  });

  it("adds the booking at once, then rolls back and shows the API message on a 409", async () => {
    await screen.findByRole("option", { name: /Oscilloscope/ });
    await screen.findByText(/You have no bookings yet/);
    await userEvent.selectOptions(screen.getByLabelText("Equipment"), "r1");
    fireEvent.change(screen.getByLabelText("Units"), { target: { value: "9" } });
    fireEvent.change(screen.getByLabelText("Start"), { target: { value: "2030-01-01T09:00" } });
    fireEvent.change(screen.getByLabelText("Return"), { target: { value: "2030-01-01T10:00" } });
    await userEvent.click(screen.getByRole("button", { name: "Book equipment" }));

    // Still waiting for the API, but the booking is already in the list.
    expect(await screen.findByRole("heading", { name: "Oscilloscope" })).toBeInTheDocument();
    await waitFor(() => expect(posts()).toHaveLength(1));

    answerPost(reply(409, { error: "not_enough_units_left", message: conflict }));

    expect(await screen.findByRole("alert")).toHaveTextContent(conflict);
    expect(screen.queryByRole("heading", { name: "Oscilloscope" })).not.toBeInTheDocument();
  });
});
