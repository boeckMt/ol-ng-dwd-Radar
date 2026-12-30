import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  input,
  output,
  signal,
  untracked,
} from "@angular/core";
import { EventEmitter, Input, Output } from "@angular/core";
import { DatePipe, NgClass } from "@angular/common";
import { findClosestDate } from "../utills";
import { MatIconButton } from "@angular/material/button";
import { MatIcon } from "@angular/material/icon";
import { MatSlider, MatSliderThumb } from "@angular/material/slider";
import { FormsModule } from "@angular/forms";

export interface IdateChange {
  last: string | undefined;
  now: string;
  next: string | undefined;
}

@Component({
  selector: "app-time-slider",
  standalone: true,
  templateUrl: "./time-slider.component.html",
  styleUrls: ["./time-slider.component.scss"],
  providers: [DatePipe],
  imports: [
    MatIconButton,
    MatIcon,
    NgClass,
    MatSlider,
    MatSliderThumb,
    FormsModule,
  ],
})
export class TimeSliderComponent {
  /** ISO string dates UTC */
  dates = input<string[]>([]);
  startTime = input<string>();
  dateChange = output<IdateChange>();

  public sValue = signal(0);
  public sMin = signal(0);
  public sMax = signal(0);
  public sStep = 1;

  dValue = signal("");
  playing = false;
  intervalID: any;
  isdisabled = signal(true);
  constructor(private datePipe: DatePipe) {
    const init = effect(() => {
      const dates = this.dates();

      //change only if dates ochange
      untracked(() => {
        const startTime = this.startTime();
        const sMin = this.sMin();
        const sMax = this.sMax();

        // only run when property "dates" is set
        if (dates.length) {
          this.isdisabled.set(false);
          this.sMax.set(dates.length - 1);
          this.dValue.set(dates[sMin]);

          const dateIndex = findClosestDate(dates).dateBefore as number;
          if (dateIndex !== -1) {
            this.dValue.set(dates[dateIndex]);
            this.sValue.set(dateIndex);
          } else {
            this.dValue.set(dates[sMax]);
            this.sValue.set(sMax);
          }

          if (startTime) {
            const startIndex = dates.indexOf(startTime);
            console.log(dateIndex, dates[dateIndex]);
            console.log(startTime, startIndex, dates[startIndex]);
            console.log(dates);
            if (startIndex !== -1) {
              this.dValue.set(dates[startIndex]);
              this.sValue.set(startIndex);
            }
          }

          this.sliderOnChange();
        } else {
          this.isdisabled.set(true);
        }
      });

      // init.destroy();
    });
  }

  formatLabel = (value: number) => {
    const dates = this.dates();
    const sValue = this.sValue();
    const now = (dates.length && sValue !== undefined)
      ? this.datePipe.transform(dates[sValue], "HH:mm") || ""
      : value.toString();
    return now;
  };

  setSlider(value: "+" | "-") {
    let v = this.sValue();
    if (value === "+") {
      v += this.sStep;
      this.sValue.set(v);
      if (this.sValue() > this.sMax()) {
        this.sValue.set(this.sMax());
      }
    } else {
      v -= this.sStep;
      this.sValue.set(v);
      if (this.sValue() < this.sMin()) {
        this.sValue.set(this.sMin());
      }
    }
    this.sliderOnChange();
  }

  playSlider() {
    const time_step = 1400;
    this.playing = !this.playing;
    // console.log(this.playing);
    if (this.playing) {
      if (this.sValue() === this.sMax()) {
        this.sValue.set(this.sMin());
      }
      this.intervalID = setInterval(() => {
        this.setSlider("+");
        if (this.sValue() === this.sMax()) {
          clearInterval(this.intervalID);
          this.playing = false;
          // console.log(this.playing);
        }
      }, time_step);
    } else {
      // console.log(this.intervalID);
      clearInterval(this.intervalID);
      // console.log(this.playing);
    }
  }

  sliderOnChange() {
    const dates = this.dates();
    const sValue = this.sValue();
    console.log(sValue);
    this.dValue.set(dates[sValue] ?? "");
    this.dateChange.emit({
      last: dates[sValue - 1],
      now: dates[sValue],
      next: dates[sValue + 1],
    });
  }
}
