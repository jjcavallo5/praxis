import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import DayGraph from "./DayGraph";
import { serializeDate } from "@praxis/api";

describe("DayGraph completion icon", () => {
  it("renders timer on today when no miles are complete", () => {
    render(
      <DayGraph
        serializedDate={serializeDate()}
        maxDayMileage={10}
        dayPrescribedMiles={5}
        dayCompletedMiles={0}
      />,
    );

    const icon = screen.getByTestId("pending");
    expect(icon).toBeInTheDocument();
  });

  it("renders as complete on today when miles have been run", () => {
    render(
      <DayGraph
        serializedDate={serializeDate()}
        maxDayMileage={10}
        dayPrescribedMiles={5}
        dayCompletedMiles={5}
      />,
    );

    const icon = screen.getByTestId("completed");
    expect(icon).toBeInTheDocument();
  });

  it("renders the incomplete tag if previous day passes with no miles run", () => {
    render(
      <DayGraph
        serializedDate={serializeDate(new Date(0))}
        maxDayMileage={10}
        dayPrescribedMiles={5}
        dayCompletedMiles={0}
      />,
    );

    const icon = screen.getByTestId("incomplete");
    expect(icon).toBeInTheDocument();
  });

  it("renders as incorrect outside of 10% buffer", () => {
    render(
      <DayGraph
        serializedDate={serializeDate()}
        maxDayMileage={10}
        dayPrescribedMiles={10}
        dayCompletedMiles={11.01}
      />,
    );

    const icon = screen.getByTestId("incorrect");
    expect(icon).toBeInTheDocument();
  });

  it("renders as incorrect outside of 10% buffer (low side)", () => {
    render(
      <DayGraph
        serializedDate={serializeDate()}
        maxDayMileage={10}
        dayPrescribedMiles={10}
        dayCompletedMiles={8.99}
      />,
    );

    const icon = screen.getByTestId("incorrect");
    expect(icon).toBeInTheDocument();
  });

  it("renders partial when within 5-10% high side", () => {
    render(
      <DayGraph
        serializedDate={serializeDate()}
        maxDayMileage={10}
        dayPrescribedMiles={10}
        dayCompletedMiles={10.75}
      />,
    );

    const icon = screen.getByTestId("partial");
    expect(icon).toBeInTheDocument();
  });

  it("renders partial when within 5-10% low side", () => {
    render(
      <DayGraph
        serializedDate={serializeDate()}
        maxDayMileage={10}
        dayPrescribedMiles={10}
        dayCompletedMiles={9.25}
      />,
    );

    const icon = screen.getByTestId("partial");
    expect(icon).toBeInTheDocument();
  });

  it("renders success when within 5%", () => {
    render(
      <DayGraph
        serializedDate={serializeDate()}
        maxDayMileage={10}
        dayPrescribedMiles={10}
        dayCompletedMiles={9.75}
      />,
    );

    const icon = screen.getByTestId("completed");
    expect(icon).toBeInTheDocument();
  });
});

describe("DayGraph bar heights", () => {
  it("renders 1% height bar when max day is 0", () => {
    render(
      <DayGraph
        serializedDate={serializeDate()}
        maxDayMileage={0}
        dayPrescribedMiles={10}
        dayCompletedMiles={10}
      />,
    );

    const bar = screen.getByTestId("prescribed-bar");
    expect(bar).toBeInTheDocument();
    expect(bar).toHaveStyle({ height: "1%" });
  });
});
