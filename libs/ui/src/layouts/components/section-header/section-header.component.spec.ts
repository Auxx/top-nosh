import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SectionHeaderComponent } from './section-header.component';

@Component({
  imports: [ SectionHeaderComponent ],
  template: `
    <ui-section-header title="Ingredients" icon="restaurant">
      <button uiSectionHeaderAction>Reset</button>
    </ui-section-header>
  `
})
class TestHostComponent {}

describe('SectionHeaderComponent', () => {
  let component: SectionHeaderComponent;
  let fixture: ComponentFixture<SectionHeaderComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ SectionHeaderComponent, TestHostComponent ]
    })
      .compileComponents();

    fixture = TestBed.createComponent(SectionHeaderComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('title', 'title');
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('renders an h2 by default', () => {
    expect(fixture.nativeElement.querySelector('h2')).not.toBeNull();
  });

  it('renders the requested level', async () => {
    fixture.componentRef.setInput('level', 3);
    await fixture.whenStable();

    expect(fixture.nativeElement.querySelector('h3')).not.toBeNull();
    expect(fixture.nativeElement.querySelector('h2')).toBeNull();
  });

  it('omits the description element when there is none', () => {
    expect(fixture.nativeElement.querySelector('.description')).toBeNull();
  });

  it('renders the description when given', async () => {
    fixture.componentRef.setInput('description', 'Desc');
    await fixture.whenStable();

    expect(fixture.nativeElement.querySelector('.description').textContent.trim()).toBe('Desc');
  });

  it('projects content marked with uiSectionHeaderAction into the actions slot', () => {
    const hostFixture = TestBed.createComponent(TestHostComponent);
    hostFixture.detectChanges();

    const action = hostFixture.nativeElement.querySelector('button[uiSectionHeaderAction]');
    expect(action).not.toBeNull();
    expect(action.closest('.actions')).not.toBeNull();
  });

  it('renders an empty actions slot when no action is projected', () => {
    fixture.detectChanges();

    const actions = fixture.nativeElement.querySelector('.actions');
    expect(actions).not.toBeNull();
    expect(actions.children).toHaveLength(0);
  });
});
