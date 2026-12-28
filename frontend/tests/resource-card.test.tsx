import { render, screen } from "@testing-library/react";
import { ResourceCard } from "@/components/resource-card";
import type { Resource } from "@/lib/types";

const multimeter: Resource = {
  id: "r1",
  name: "Fluke 115 Multimeter",
  category: "instrument",
  description: "Digital multimeter",
  location: "Lab 3",
  totalUnits: 6,
  availableUnits: 4,
};

describe("ResourceCard", () => {
  it("shows how many units are available and links to the detail page", () => {
    render(<ResourceCard resource={multimeter} />);
    expect(screen.getByText("4 of 6 available now")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: multimeter.name })).toHaveAttribute("href", "/resources/r1");
  });

  it("says so when no units are left", () => {
    render(<ResourceCard resource={{ ...multimeter, availableUnits: 0 }} />);
    expect(screen.getByText("None available now")).toBeInTheDocument();
  });
});
