import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-home',
  imports: [RouterLink],
  template: `
    <section aria-labelledby="home-heading">
      <p class="eyebrow">Home</p>
      <h2 id="home-heading">Build apart.<br />Work together.</h2>
      <p class="intro">Load the Flights remote and try sharing state between two Angular apps.</p>
      <div
        class="architecture"
        aria-label="The shell loads the Flights remote. Both use one shared service."
      >
        <div class="app-node">
          <span>HOST</span><strong>Shell</strong><small>Navigation & workspace</small>
        </div>
        <div class="connector" aria-hidden="true">↓</div>
        <div class="app-node remote">
          <span>REMOTE</span><strong>Flights</strong><small>Loaded from mfe1</small>
        </div>
        <div class="service">One shared service</div>
      </div>
      <div class="next-step">
        <p>
          <strong>See the connection.</strong><br />Open Flights, then increment either counter.
        </p>
      </div>
      <a routerLink="/flights">Open Flights</a>
    </section>
  `,
  styles: `
    :host {
      display: block;
      height: 100%;
    }
    * {
      box-sizing: border-box;
    }
    section {
      min-height: 100%;
      padding: 32px;
      background: #fff;
      border: 1px solid #dce5e2;
      border-radius: 20px;
    }
    .eyebrow {
      color: #58776e;
      font-size: 12px;
      letter-spacing: 2px;
      font-weight: 750;
      margin: 4px 0 24px;
    }
    h2 {
      font-size: clamp(30px, 3.3vw, 42px);
      line-height: 1.12;
      letter-spacing: -1.4px;
      font-weight: 600;
      margin: 0 0 18px;
    }
    .intro {
      font-size: 16px;
      line-height: 1.7;
      color: #607078;
      max-width: 380px;
      margin: 0;
    }
    .architecture {
      padding: 24px 0;
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 12px;
    }
    .app-node {
      border: 1px solid #dbe5e0;
      border-radius: 10px;
      background: #f6f8f6;
      padding: 16px;
      min-width: 0;
    }
    .app-node span {
      color: #50675d;
      font-size: 12px;
      letter-spacing: 1px;
      font-weight: 700;
    }
    .app-node strong {
      display: block;
      font-size: 22px;
      font-weight: 600;
      margin: 10px 0 4px;
    }
    .app-node small {
      font-size: 12px;
      color: #5b6e66;
    }
    .remote {
      background: #eaf6f0;
      border-color: #bbdccc;
    }
    .connector {
      display: none;
    }
    .service {
      grid-column: 1 / -1;
      border-top: 1px dashed #a9c3b8;
      padding: 12px 4px 0;
      color: #3f6a5c;
      font-size: 14px;
      display: flex;
      justify-content: space-between;
    }
    .next-step {
      display: flex;
      align-items: center;
      gap: 14px;
      border-top: 1px solid #e2e8e5;
      padding-top: 18px;
    }
    .next-step p {
      font-size: 16px;
      line-height: 1.8;
      color: #64736e;
      margin: 0;
    }
    .next-step strong {
      color: #263e36;
      font-weight: 650;
    }
    a {
      display: flex;
      justify-content: space-between;
      align-items: center;
      background: #edf4ef;
      color: #255b49;
      padding: 14px 16px;
      border-radius: 9px;
      font-size: 16px;
      font-weight: 650;
      text-decoration: none;
      margin-top: 20px;
    }
    a:hover {
      background: #dceee4;
    }
    a:focus-visible {
      outline: 3px solid #16836d;
      outline-offset: 4px;
    }
    @media (max-width: 420px) {
      section {
        padding: 24px;
      }
      .architecture {
        grid-template-columns: 1fr;
      }
      .connector {
        display: block;
        text-align: center;
        color: #417562;
      }
    }
  `,
})
export class HomeComponent {}
