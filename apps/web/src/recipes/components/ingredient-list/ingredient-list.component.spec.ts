import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatMenu, MatMenuTrigger } from '@angular/material/menu';
import { MiniBadgeComponent, NoticeComponent } from '@top-nosh/ui';
import { MockComponents, MockDirectives } from 'ng-mocks';
import {
  AddToShoppingListDirective
} from '../../../shopping-lists/directives/add-to-shopping-list/add-to-shopping-list.directive';
import { getTranslocoModule } from '../../../system/transloco-testing.module';
import { RecipeDetails } from '../../models/recipe-details.types';

import { IngredientListComponent } from './ingredient-list.component';

describe('IngredientListComponent', () => {
  let component: IngredientListComponent;
  let fixture: ComponentFixture<IngredientListComponent>;

  const recipe: RecipeDetails = {
    id: 'recipe-1',
    name: 'Test recipe',
    cuisine: 'Test',
    category: 'Test',
    description: '',
    servings: 1,
    isShared: false,
    stages: [
      {
        id: 'stage-1',
        recipeId: 'recipe-1',
        name: 'Preparation',
        order: 0,
        steps: [],
        ingredients: [
          { id: 'ingredient-1', stageId: 'stage-1', name: 'Tomato', quantity: 2, unit: 'ITEM_COUNT', order: 0 },
          { id: 'ingredient-2', stageId: 'stage-1', name: 'Onion', quantity: 1, unit: 'ITEM_COUNT', order: 1 }
        ]
      },
      {
        id: 'stage-2',
        recipeId: 'recipe-1',
        name: 'Cooking',
        order: 1,
        steps: [],
        ingredients: [
          { id: 'ingredient-3', stageId: 'stage-2', name: 'Garlic', quantity: 3, unit: 'ITEM_COUNT', order: 0 }
        ]
      }
    ],
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z'
  };

  const getResetButton = (): HTMLButtonElement | null =>
    fixture.nativeElement.querySelector('[data-testid="reset-ingredients-btn"]');

  const getCheckboxes = (): HTMLInputElement[] => [
    ...fixture.nativeElement.querySelectorAll<HTMLInputElement>('mat-checkbox input[type="checkbox"]')
  ];

  const enterCookingMode = (): void => {
    fixture.componentRef.setInput('selectable', true);
    fixture.componentRef.setInput('groupByStage', true);
    fixture.detectChanges();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        IngredientListComponent,
        MockComponents(
          MatMenu,
          NoticeComponent,
          MiniBadgeComponent
        ),
        MockDirectives(
          MatMenuTrigger,
          AddToShoppingListDirective
        ),
        getTranslocoModule()
      ]
    })
      .compileComponents();

    fixture = TestBed.createComponent(IngredientListComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('recipe', recipe);
    fixture.componentRef.setInput('servings', 1);
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('checkbox state', () => {
    it('tracks checked ingredients by key', () => {
      enterCookingMode();

      const tomato = recipe.stages[0].ingredients[0];
      component.onToggleIngredient(tomato, true);
      fixture.detectChanges();

      expect(component.isChecked(tomato)).toBe(true);
      expect(component.hasCheckedIngredients()).toBe(true);

      component.onToggleIngredient(tomato, false);
      fixture.detectChanges();

      expect(component.isChecked(tomato)).toBe(false);
      expect(component.hasCheckedIngredients()).toBe(false);
    });

    it('tracks the same ingredient in different stages independently', () => {
      fixture.componentRef.setInput('recipe', {
        ...recipe,
        stages: [
          {
            id: 'stage-1',
            recipeId: 'recipe-1',
            name: 'Preparation',
            order: 0,
            steps: [],
            ingredients: [
              { id: 'ingredient-1', stageId: 'stage-1', name: 'Tomato', quantity: 2, unit: 'ITEM_COUNT', order: 0 }
            ]
          },
          {
            id: 'stage-2',
            recipeId: 'recipe-1',
            name: 'Cooking',
            order: 1,
            steps: [],
            ingredients: [
              { id: 'ingredient-4', stageId: 'stage-2', name: 'Tomato', quantity: 1, unit: 'ITEM_COUNT', order: 0 }
            ]
          }
        ]
      });
      enterCookingMode();

      const checkboxes = getCheckboxes();
      expect(checkboxes).toHaveLength(2);

      checkboxes[0].click();
      fixture.detectChanges();

      expect(checkboxes[0].checked).toBe(true);
      expect(checkboxes[1].checked).toBe(false);
    });
  });

  describe('reset button', () => {
    it('is not rendered outside cooking mode', () => {
      fixture.detectChanges();

      expect(getResetButton()).toBeNull();
    });

    it('is rendered in cooking mode', () => {
      enterCookingMode();

      expect(getResetButton()).not.toBeNull();
    });

    it('is disabled while no ingredient is checked', () => {
      enterCookingMode();

      expect(getResetButton()?.disabled).toBe(true);
    });

    it('becomes enabled once an ingredient is checked', () => {
      enterCookingMode();

      getCheckboxes()[0].click();
      fixture.detectChanges();

      expect(getResetButton()?.disabled).toBe(false);
    });

    it('unchecks every ingredient when clicked', () => {
      enterCookingMode();

      getCheckboxes().forEach(checkbox => checkbox.click());
      fixture.detectChanges();

      expect(getCheckboxes().every(checkbox => checkbox.checked)).toBe(true);

      getResetButton()?.click();
      fixture.detectChanges();

      expect(getCheckboxes().every(checkbox => !checkbox.checked)).toBe(true);
      expect(component.checkedIngredients().size).toBe(0);
      expect(getResetButton()?.disabled).toBe(true);
    });
  });
});
