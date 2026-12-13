Every text a block shows comes from its props, so any i18n library works. The table below lists the props with an English default. Give them your translations once, in `BlocksProvider`'s `override`, and build it again when the language changes:

```tsx
import { AsyncState, BlocksProvider, RecordDrawer } from "mantine-blocks";
import { type ReactNode, useMemo } from "react";
import { useTranslation } from "react-i18next";

export function Providers({ children }: { children: ReactNode }) {
	const { t } = useTranslation();
	const override = useMemo(
		() => ({
			components: {
				AsyncState: AsyncState.extend({ defaultProps: { errorTitle: t("loadFailed"), retryLabel: t("retry") } }),
				RecordDrawer: RecordDrawer.extend({
					defaultProps: {
						previousLabel: t("previous"),
						nextLabel: t("next"),
						positionLabel: (position, total, formattedPosition, formattedTotal) =>
							t("position", { position: formattedPosition, total: formattedTotal }),
					},
				}),
			},
		}),
		[t],
	);

	return <BlocksProvider override={override}>{children}</BlocksProvider>;
}
```

A prop set on one block still wins over these defaults. Label functions, such as `positionLabel`, get their numbers already formatted.

Numbers, dates and plural forms follow the `locale` of the format settings, which is the browser's language until you set it. Set it when the user switches languages:

```tsx
const [, setFormats] = useFormatSettings();

const switchLanguage = (language: string) => {
	void i18n.changeLanguage(language);
	setFormats((current) => ({ ...current, locale: language }));
};
```

In the admin kit, the kit's own texts, such as its pagination and its messages, come from ra-core's `i18nProvider`, which `Admin` takes, in English by default. It adds three keys to react-admin's, which fall back to English: `mantine-admin-kit.message.unsaved_changes`, `mantine-admin-kit.action.discard` and `mantine-admin-kit.validation.invalid`. The blocks it renders take their translations as above, in `Admin`'s `override`.

## Text props

<!-- text-props:start -->

<!-- Generated from the blocks' props by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Component               | Prop                    | Default                                                                                                       |
| ----------------------- | ----------------------- | ------------------------------------------------------------------------------------------------------------- |
| `ActivityTimeline`      | `errorMessage`          | `"That didn't work. Try again."`                                                                              |
| `ActivityTimeline`      | `loadingLabel`          | `"Loading"`                                                                                                   |
| `ActivityTimeline`      | `loadMoreLabel`         | `"Load more"`                                                                                                 |
| `ActivityTimeline`      | `showChangesLabel`      | `` (count, formatted) => count === 1 ? "Show the change" : `Show ${formatted} changes` ``                     |
| `AddressFilter`         | `clearLabel`            | `"Clear"`                                                                                                     |
| `AddressFilter`         | `operatorLabel`         | `"Condition"`                                                                                                 |
| `AddressFilter`         | `operatorLabels`        | `{ contains: "contains", isEmpty: "is empty", isNotEmpty: "is not empty" }`                                   |
| `AddressInput`          | `cityLabel`             | `"City"`                                                                                                      |
| `AddressInput`          | `countryLabel`          | `"Country"`                                                                                                   |
| `AddressInput`          | `line1Label`            | `"Address"`                                                                                                   |
| `AddressInput`          | `line2Label`            | `"Address line 2"`                                                                                            |
| `AddressInput`          | `postalCodeLabel`       | `"Postal code"`                                                                                               |
| `AddressInput`          | `regionLabel`           | `"Region"`                                                                                                    |
| `AdvancedFilterBuilder` | `addConditionLabel`     | `"Add condition"`                                                                                             |
| `AdvancedFilterBuilder` | `addGroupLabel`         | `"Add group"`                                                                                                 |
| `AdvancedFilterBuilder` | `andLabel`              | `"and"`                                                                                                       |
| `AdvancedFilterBuilder` | `conjunctionLabel`      | `"Match"`                                                                                                     |
| `AdvancedFilterBuilder` | `fieldLabel`            | `"Field"`                                                                                                     |
| `AdvancedFilterBuilder` | `orLabel`               | `"or"`                                                                                                        |
| `AdvancedFilterBuilder` | `removeConditionLabel`  | `"Remove condition"`                                                                                          |
| `AdvancedFilterBuilder` | `removeGroupLabel`      | `"Remove group"`                                                                                              |
| `AdvancedFilterBuilder` | `whereLabel`            | `"Where"`                                                                                                     |
| `AppFrame`              | `bottomNavigationLabel` | `"Secondary navigation"`                                                                                      |
| `AppFrame`              | `closeLabel`            | `"Close navigation"`                                                                                          |
| `AppFrame`              | `collapseLabel`         | `"Collapse sidebar"`                                                                                          |
| `AppFrame`              | `expandLabel`           | `"Expand sidebar"`                                                                                            |
| `AppFrame`              | `openLabel`             | `"Open navigation"`                                                                                           |
| `AppFrame`              | `resizeLabel`           | `"Resize sidebar"`                                                                                            |
| `AppFrame`              | `searchLabel`           | `"Search"`                                                                                                    |
| `AppFrame`              | `shortcutLabel`         | `"Collapse or expand the sidebar"`                                                                            |
| `AppFrame`              | `sidebarLabel`          | `"Sidebar"`                                                                                                   |
| `AsyncState`            | `clearFiltersLabel`     | `"Clear filters"`                                                                                             |
| `AsyncState`            | `emptyTitle`            | `"Nothing here yet"`                                                                                          |
| `AsyncState`            | `errorTitle`            | `"This didn't load"`                                                                                          |
| `AsyncState`            | `noMatchDescription`    | `"Try other filters."`                                                                                        |
| `AsyncState`            | `noMatchTitle`          | `"Nothing matches"`                                                                                           |
| `AsyncState`            | `retryLabel`            | `"Retry"`                                                                                                     |
| `AuditLog`              | `actionLabel`           | `"Action"`                                                                                                    |
| `AuditLog`              | `actionsLabel`          | `"Actions"`                                                                                                   |
| `AuditLog`              | `actorLabel`            | `"Actor"`                                                                                                     |
| `AuditLog`              | `changesLabel`          | `"Changes"`                                                                                                   |
| `AuditLog`              | `dateLabel`             | `"Date"`                                                                                                      |
| `AuditLog`              | `moreActionsLabel`      | `"More actions"`                                                                                              |
| `AuditLog`              | `noMatchText`           | `"Nothing matches these filters"`                                                                             |
| `AuditLog`              | `showChangesLabel`      | `` (count, formatted) => count === 1 ? "Show the change" : `Show ${formatted} changes` ``                     |
| `AuditLog`              | `sourceLabel`           | `"Source"`                                                                                                    |
| `AuditLog`              | `targetLabel`           | `"Target"`                                                                                                    |
| `AutosaveStatus`        | `failedLabel`           | `"Couldn't save"`                                                                                             |
| `AutosaveStatus`        | `retryLabel`            | `"Retry"`                                                                                                     |
| `AutosaveStatus`        | `savedLabel`            | `"Saved"`                                                                                                     |
| `AutosaveStatus`        | `savingLabel`           | `"Saving…"`                                                                                                   |
| `BooleanFilter`         | `anyLabel`              | `"Any"`                                                                                                       |
| `BooleanFilter`         | `clearLabel`            | `"Clear"`                                                                                                     |
| `BooleanFilter`         | `noLabel`               | `"No"`                                                                                                        |
| `BooleanFilter`         | `yesLabel`              | `"Yes"`                                                                                                       |
| `BulkEditor`            | `applyLabel`            | `` (count, formatted) => `Update ${formatted}` ``                                                             |
| `BulkEditor`            | `cancelLabel`           | `"Cancel"`                                                                                                    |
| `BulkEditor`            | `closeLabel`            | `"Close"`                                                                                                     |
| `BulkEditor`            | `errorMessage`          | `"That didn't work. Try again."`                                                                              |
| `BulkEditor`            | `fieldLabel`            | `"Field"`                                                                                                     |
| `BulkEditor`            | `moreLabel`             | `` (count, formatted) => `And ${formatted} more` ``                                                           |
| `BulkEditor`            | `title`                 | `` (count, formatted) => `Edit ${formatted} selected` ``                                                      |
| `BulkEditor`            | `unchangedLabel`        | `` (count, formatted) => `${formatted} already ${count === 1 ? "has" : "have"} this value` ``                 |
| `BulkEditor`            | `valueLabel`            | `"New value"`                                                                                                 |
| `ColumnsMenu`           | `label`                 | `"Columns"`                                                                                                   |
| `ColumnsMenu`           | `movedLabel`            | `` (column, position, count) => `${column} moved to position ${position} of ${count}` ``                      |
| `ColumnsMenu`           | `moveHint`              | `"Drag, or press the up and down arrow keys"`                                                                 |
| `ColumnsMenu`           | `moveLabel`             | `` (column) => `Move ${column}` ``                                                                            |
| `ColumnsMenu`           | `resetLabel`            | `"Reset columns"`                                                                                             |
| `CommandPalette`        | `calculatorHint`        | `"Type a calculation with +, −, *, / and parentheses"`                                                        |
| `CommandPalette`        | `calculatorLabel`       | `"Calculator"`                                                                                                |
| `CommandPalette`        | `copyFailedLabel`       | `"Couldn't copy the result"`                                                                                  |
| `CommandPalette`        | `copyResultLabel`       | `"Copy the result"`                                                                                           |
| `CommandPalette`        | `navigationLabel`       | `"Go to"`                                                                                                     |
| `CommandPalette`        | `nothingFoundLabel`     | `` (query) => `Nothing matches "${query}"` ``                                                                 |
| `CommandPalette`        | `placeholder`           | `"Search or run a command"`                                                                                   |
| `CommandPalette`        | `recentLabel`           | `"Recent"`                                                                                                    |
| `CommandPalette`        | `recordsLabel`          | `"Records"`                                                                                                   |
| `CommandPalette`        | `searchingLabel`        | `"Searching"`                                                                                                 |
| `CommandPalette`        | `shortcutLabel`         | `"Open the command palette"`                                                                                  |
| `CommandPalette`        | `shortcutsLabel`        | `"Keyboard shortcuts"`                                                                                        |
| `CommandPalette`        | `thenLabel`             | `"then"`                                                                                                      |
| `CommandPalette`        | `unknownVariableLabel`  | `` (name) => `No variable is called @${name}` ``                                                              |
| `CommandPalette`        | `variablesLabel`        | `"Variables"`                                                                                                 |
| `CommentsThread`        | `actionsLabel`          | `"Comment actions"`                                                                                           |
| `CommentsThread`        | `cancelLabel`           | `"Cancel"`                                                                                                    |
| `CommentsThread`        | `deleteLabel`           | `"Delete comment"`                                                                                            |
| `CommentsThread`        | `editedLabel`           | `"edited"`                                                                                                    |
| `CommentsThread`        | `editLabel`             | `"Edit comment"`                                                                                              |
| `CommentsThread`        | `errorMessage`          | `"That didn't work. Try again."`                                                                              |
| `CommentsThread`        | `placeholder`           | `"Leave a comment"`                                                                                           |
| `CommentsThread`        | `saveLabel`             | `"Save"`                                                                                                      |
| `CommentsThread`        | `submitLabel`           | `"Comment"`                                                                                                   |
| `ConfirmAction`         | `cancelLabel`           | `"Cancel"`                                                                                                    |
| `ConfirmAction`         | `closeLabel`            | `"Close"`                                                                                                     |
| `ConfirmAction`         | `errorMessage`          | `"That didn't work. Try again."`                                                                              |
| `ConfirmAction`         | `invalidError`          | `"Invalid value"`                                                                                             |
| `ConfirmAction`         | `phraseLabel`           | `` (phrase) => `Type "${phrase}" to confirm` ``                                                               |
| `ConfirmAction`         | `reasonLabel`           | `"Reason"`                                                                                                    |
| `ConfirmAction`         | `requiredError`         | `"Required"`                                                                                                  |
| `CopyableText`          | `copiedLabel`           | `"Copied"`                                                                                                    |
| `CopyableText`          | `copyLabel`             | `"Copy"`                                                                                                      |
| `CopyableText`          | `failedLabel`           | `"Couldn't copy"`                                                                                             |
| `CountryFilter`         | `clearLabel`            | `"Clear"`                                                                                                     |
| `CountryFilter`         | `operatorLabel`         | `"Condition"`                                                                                                 |
| `CountryFilter`         | `operatorLabels`        | `{ isAnyOf: "is", isNoneOf: "is not", isEmpty: "is empty", isNotEmpty: "is not empty" }`                      |
| `CountrySelect`         | `allLabel`              | `"All countries"`                                                                                             |
| `CountrySelect`         | `pinnedLabel`           | `"Pinned"`                                                                                                    |
| `CurrencyFilter`        | `clearLabel`            | `"Clear"`                                                                                                     |
| `CurrencyFilter`        | `operatorLabel`         | `"Condition"`                                                                                                 |
| `CurrencyFilter`        | `operatorLabels`        | `{ isAnyOf: "is", isNoneOf: "is not", isEmpty: "is empty", isNotEmpty: "is not empty" }`                      |
| `CurrencySelect`        | `allLabel`              | `"All currencies"`                                                                                            |
| `CurrencySelect`        | `pinnedLabel`           | `"Pinned"`                                                                                                    |
| `Dashboard`             | `deltaLabel`            | `"vs previous period"`                                                                                        |
| `Dashboard`             | `errorMessage`          | `"Couldn't refresh. Try again."`                                                                              |
| `Dashboard`             | `refreshLabel`          | `"Refresh"`                                                                                                   |
| `Dashboard`             | `resetLabel`            | `"Reset"`                                                                                                     |
| `Dashboard`             | `updatedLabel`          | `"Updated"`                                                                                                   |
| `DateFilter`            | `clearLabel`            | `"Clear"`                                                                                                     |
| `DateFilter`            | `placeholder`           | `"Any date"`                                                                                                  |
| `DateRangeInput`        | `clearLabel`            | `"Clear"`                                                                                                     |
| `DateRangeInput`        | `fromLabel`             | `"From"`                                                                                                      |
| `DateRangeInput`        | `toLabel`               | `"To"`                                                                                                        |
| `DateRangePicker`       | `fromLabel`             | `"From"`                                                                                                      |
| `DateRangePicker`       | `toLabel`               | `"To"`                                                                                                        |
| `DiffView`              | `afterLabel`            | `"After"`                                                                                                     |
| `DiffView`              | `beforeLabel`           | `"Before"`                                                                                                    |
| `DiffView`              | `fieldLabel`            | `"Field"`                                                                                                     |
| `DiffView`              | `showAllLabel`          | `"Show all"`                                                                                                  |
| `DiffView`              | `showLessLabel`         | `"Show less"`                                                                                                 |
| `DurationFilter`        | `clearLabel`            | `"Clear"`                                                                                                     |
| `DurationFilter`        | `maxLabel`              | `"Max"`                                                                                                       |
| `DurationFilter`        | `minLabel`              | `"Min"`                                                                                                       |
| `DurationFilter`        | `operatorLabel`         | `"Condition"`                                                                                                 |
| `DurationFilter`        | `operatorLabels`        | `{ is: "=", greaterThan: ">", lessThan: "<", between: "↔", isEmpty: "is empty", isNotEmpty: "is not empty" }` |
| `DurationInput`         | `unitLabel`             | `"Unit"`                                                                                                      |
| `EntityMultiSelect`     | `createLabel`           | `"Create "{query}""`                                                                                          |
| `EntityMultiSelect`     | `emptyLabel`            | `"Type to search"`                                                                                            |
| `EntityMultiSelect`     | `nothingFoundLabel`     | `"Nothing matches "{query}""`                                                                                 |
| `EntityMultiSelect`     | `recentLabel`           | `"Recent"`                                                                                                    |
| `EntityMultiSelect`     | `searchingLabel`        | `"Searching"`                                                                                                 |
| `EntitySelect`          | `clearLabel`            | `"Clear"`                                                                                                     |
| `EntitySelect`          | `createLabel`           | `"Create "{query}""`                                                                                          |
| `EntitySelect`          | `emptyLabel`            | `"Type to search"`                                                                                            |
| `EntitySelect`          | `nothingFoundLabel`     | `"Nothing matches "{query}""`                                                                                 |
| `EntitySelect`          | `recentLabel`           | `"Recent"`                                                                                                    |
| `EntitySelect`          | `searchingLabel`        | `"Searching"`                                                                                                 |
| `EnumFilter`            | `clearLabel`            | `"Clear"`                                                                                                     |
| `EnumFilter`            | `operatorLabel`         | `"Condition"`                                                                                                 |
| `EnumFilter`            | `operatorLabels`        | `{ isAnyOf: "is", isNoneOf: "is not", isEmpty: "is empty", isNotEmpty: "is not empty" }`                      |
| `ExportDialog`          | `cancelLabel`           | `"Cancel"`                                                                                                    |
| `ExportDialog`          | `closeLabel`            | `"Close"`                                                                                                     |
| `ExportDialog`          | `columnsLabel`          | `"Columns"`                                                                                                   |
| `ExportDialog`          | `downloadLabel`         | `"Download CSV"`                                                                                              |
| `ExportDialog`          | `errorMessage`          | `"That didn't work. Try again."`                                                                              |
| `ExportDialog`          | `matchingLabel`         | `` (count, formatted) => `All matching (${formatted})` ``                                                     |
| `ExportDialog`          | `rowsLabel`             | `"Rows"`                                                                                                      |
| `ExportDialog`          | `selectedLabel`         | `` (count, formatted) => `Selected (${formatted})` ``                                                         |
| `ExportDialog`          | `title`                 | `` (count, formatted) => `Export ${formatted} ${count === 1 ? "row" : "rows"}` ``                             |
| `FileList`              | `downloadLabel`         | `"Download"`                                                                                                  |
| `FileList`              | `emptyLabel`            | `"No files yet"`                                                                                              |
| `FileList`              | `errorMessage`          | `"That didn't work. Try again."`                                                                              |
| `FileList`              | `rejectLabel`           | `` (names) => `Can't add ${names}` ``                                                                         |
| `FileList`              | `removeLabel`           | `` (name) => `Remove ${name}` ``                                                                              |
| `FileList`              | `uploadLabel`           | `"Add files"`                                                                                                 |
| `FilePreview`           | `downloadLabel`         | `"Download"`                                                                                                  |
| `FilePreview`           | `labels`                | `DEFAULT_LABELS`                                                                                              |
| `FilePreview`           | `openLabel`             | `"Open in a new tab"`                                                                                         |
| `FilePreview`           | `unsupportedLabel`      | `"This file has no preview"`                                                                                  |
| `FilterBar`             | `addLabel`              | `"Add filter"`                                                                                                |
| `FilterBar`             | `advancedLabel`         | `"Advanced"`                                                                                                  |
| `FilterBar`             | `clearAllLabel`         | `"Clear filters"`                                                                                             |
| `FilterBar`             | `lockedLabel`           | `"Locked"`                                                                                                    |
| `FilterBar`             | `searchPlaceholder`     | `"Search"`                                                                                                    |
| `IbanFilter`            | `clearLabel`            | `"Clear"`                                                                                                     |
| `IbanFilter`            | `operatorLabel`         | `"Condition"`                                                                                                 |
| `IbanFilter`            | `operatorLabels`        | `{ is: "is", isNot: "is not", isEmpty: "is empty", isNotEmpty: "is not empty" }`                              |
| `InfiniteFeed`          | `errorMessage`          | `"That didn't work. Try again."`                                                                              |
| `InfiniteFeed`          | `loadingLabel`          | `"Loading"`                                                                                                   |
| `InfiniteFeed`          | `loadMoreLabel`         | `"Load more"`                                                                                                 |
| `InlineEdit`            | `editLabel`             | `` (label) => `Edit ${label}` ``                                                                              |
| `KanbanBoard`           | `errorMessage`          | `"That didn't work. Try again."`                                                                              |
| `KanbanBoard`           | `movedLabel`            | `` (column) => `Moved to ${column}` ``                                                                        |
| `KanbanBoard`           | `moveHint`              | `"Drag, or press the left and right arrow keys"`                                                              |
| `KanbanBoard`           | `nextLabel`             | `"Move the card to the next column"`                                                                          |
| `KanbanBoard`           | `previousLabel`         | `"Move the card to the previous column"`                                                                      |
| `KanbanBoard`           | `shortcutsGroup`        | `"Board"`                                                                                                     |
| `LanguageFilter`        | `clearLabel`            | `"Clear"`                                                                                                     |
| `LanguageFilter`        | `operatorLabel`         | `"Condition"`                                                                                                 |
| `LanguageFilter`        | `operatorLabels`        | `{ isAnyOf: "is", isNoneOf: "is not", isEmpty: "is empty", isNotEmpty: "is not empty" }`                      |
| `LanguageSelect`        | `allLabel`              | `"All languages"`                                                                                             |
| `LanguageSelect`        | `pinnedLabel`           | `"Pinned"`                                                                                                    |
| `MetricCard`            | `emptyTitle`            | `"Nothing here yet"`                                                                                          |
| `MetricCard`            | `errorTitle`            | `"This didn't load"`                                                                                          |
| `MetricCard`            | `linkLabel`             | `"View all"`                                                                                                  |
| `MetricCard`            | `retryLabel`            | `"Retry"`                                                                                                     |
| `MoneyFilter`           | `clearLabel`            | `"Clear"`                                                                                                     |
| `MoneyFilter`           | `maxLabel`              | `"Max"`                                                                                                       |
| `MoneyFilter`           | `minLabel`              | `"Min"`                                                                                                       |
| `MoneyFilter`           | `operatorLabel`         | `"Condition"`                                                                                                 |
| `MoneyFilter`           | `operatorLabels`        | `{ is: "=", greaterThan: ">", lessThan: "<", between: "↔", isEmpty: "is empty", isNotEmpty: "is not empty" }` |
| `MoneyInput`            | `currencyLabel`         | `"Currency"`                                                                                                  |
| `NewPasswordInput`      | `passedLabel`           | `"done"`                                                                                                      |
| `NewPasswordInput`      | `pendingLabel`          | `"not yet"`                                                                                                   |
| `NumberFilter`          | `clearLabel`            | `"Clear"`                                                                                                     |
| `NumberFilter`          | `maxLabel`              | `"Max"`                                                                                                       |
| `NumberFilter`          | `minLabel`              | `"Min"`                                                                                                       |
| `NumberFilter`          | `operatorLabel`         | `"Condition"`                                                                                                 |
| `NumberFilter`          | `operatorLabels`        | `{ is: "=", greaterThan: ">", lessThan: "<", between: "↔", isEmpty: "is empty", isNotEmpty: "is not empty" }` |
| `PageHeader`            | `breadcrumbsLabel`      | `"Breadcrumbs"`                                                                                               |
| `PageHeader`            | `errorMessage`          | `"That didn't work. Try again."`                                                                              |
| `PageHeader`            | `moreLabel`             | `"More actions"`                                                                                              |
| `PermissionMatrix`      | `checkboxLabel`         | `` (role, permission) => `${permission}, ${role}` ``                                                          |
| `PermissionMatrix`      | `permissionLabel`       | `"Permission"`                                                                                                |
| `RecordDrawer`          | `closeLabel`            | `"Close"`                                                                                                     |
| `RecordDrawer`          | `nextLabel`             | `"Next"`                                                                                                      |
| `RecordDrawer`          | `positionLabel`         | `` (position, total, formattedPosition, formattedTotal) => `${formattedPosition} of ${formattedTotal}` ``     |
| `RecordDrawer`          | `previousLabel`         | `"Previous"`                                                                                                  |
| `RecordDrawer`          | `resizeLabel`           | `"Resize"`                                                                                                    |
| `RecordDrawer`          | `shortcutsGroup`        | `"Record"`                                                                                                    |
| `RecordTable`           | `actionsLabel`          | `"Actions"`                                                                                                   |
| `RecordTable`           | `errorMessage`          | `"That didn't work. Try again."`                                                                              |
| `RecordTable`           | `moreActionsLabel`      | `"More actions"`                                                                                              |
| `RecordTable`           | `noMatchText`           | `"Nothing matches these filters"`                                                                             |
| `RelationFilter`        | `clearLabel`            | `"Clear"`                                                                                                     |
| `RelationFilter`        | `operatorLabel`         | `"Condition"`                                                                                                 |
| `RelationFilter`        | `operatorLabels`        | `{ isAnyOf: "is", isNoneOf: "is not", isEmpty: "is empty", isNotEmpty: "is not empty" }`                      |
| `SaveBar`               | `dirtyLabel`            | `"Unsaved changes"`                                                                                           |
| `SaveBar`               | `discardLabel`          | `"Discard"`                                                                                                   |
| `SaveBar`               | `saveLabel`             | `"Save"`                                                                                                      |
| `SavedViews`            | `cancelLabel`           | `"Cancel"`                                                                                                    |
| `SavedViews`            | `defaultLabel`          | `"All"`                                                                                                       |
| `SavedViews`            | `deleteLabel`           | `` (name) => `Delete ${name}` ``                                                                              |
| `SavedViews`            | `errorMessage`          | `"That didn't work. Try again."`                                                                              |
| `SavedViews`            | `modifiedLabel`         | `"Modified"`                                                                                                  |
| `SavedViews`            | `moreLabel`             | `"More views"`                                                                                                |
| `SavedViews`            | `nameLabel`             | `"Name"`                                                                                                      |
| `SavedViews`            | `saveLabel`             | `"Save as new view"`                                                                                          |
| `SavedViews`            | `submitLabel`           | `"Save"`                                                                                                      |
| `SavedViews`            | `updateLabel`           | `` (name) => `Update ${name}` ``                                                                              |
| `SavedViews`            | `viewsLabel`            | `"Views"`                                                                                                     |
| `SchemaForm`            | `cancelLabel`           | `"Cancel"`                                                                                                    |
| `SchemaForm`            | `errorMessage`          | `"Couldn't save. Try again."`                                                                                 |
| `SchemaForm`            | `invalidError`          | `"Invalid value"`                                                                                             |
| `SchemaForm`            | `requiredError`         | `"Required"`                                                                                                  |
| `SchemaForm`            | `submitLabel`           | `"Create"`                                                                                                    |
| `SelectionBar`          | `clearLabel`            | `"Clear selection"`                                                                                           |
| `SelectionBar`          | `countLabel`            | `` (count, formatted) => `${formatted} selected` ``                                                           |
| `SelectionBar`          | `selectAllLabel`        | `` (total, formatted) => `Select all ${formatted}` ``                                                         |
| `SettingsLayout`        | `backLabel`             | `"Settings"`                                                                                                  |
| `ShortcutHint`          | `separator`             | `"or"`                                                                                                        |
| `ShortcutsDialog`       | `closeLabel`            | `"Close"`                                                                                                     |
| `ShortcutsDialog`       | `shortcutLabel`         | `"Show keyboard shortcuts"`                                                                                   |
| `ShortcutsDialog`       | `title`                 | `"Keyboard shortcuts"`                                                                                        |
| `SidebarNav`            | `label`                 | `"Main navigation"`                                                                                           |
| `SignInCard`            | `emailLabel`            | `"Email"`                                                                                                     |
| `SignInCard`            | `emailPlaceholder`      | `"name@company.com"`                                                                                          |
| `SignInCard`            | `errorMessage`          | `"That didn't work. Try again."`                                                                              |
| `SignInCard`            | `forgotPasswordLabel`   | `"Forgot password?"`                                                                                          |
| `SignInCard`            | `invalidEmailMessage`   | `"Enter an email address like name@company.com"`                                                              |
| `SignInCard`            | `orLabel`               | `"or"`                                                                                                        |
| `SignInCard`            | `passwordLabel`         | `"Password"`                                                                                                  |
| `SignInCard`            | `sendLinkLabel`         | `"Email me a sign-in link"`                                                                                   |
| `SignInCard`            | `signInLabel`           | `"Sign in"`                                                                                                   |
| `SignInCard`            | `signUpLabel`           | `"Create an account"`                                                                                         |
| `SignInCard`            | `ssoLabel`              | `"Continue with SSO"`                                                                                         |
| `SignInCard`            | `title`                 | `"Sign in"`                                                                                                   |
| `SignInCard`            | `useLinkLabel`          | `"Email me a link instead"`                                                                                   |
| `SignInCard`            | `usePasswordLabel`      | `"Use a password instead"`                                                                                    |
| `SirenFilter`           | `clearLabel`            | `"Clear"`                                                                                                     |
| `SirenFilter`           | `operatorLabel`         | `"Condition"`                                                                                                 |
| `SirenFilter`           | `operatorLabels`        | `{ is: "is", isNot: "is not", isEmpty: "is empty", isNotEmpty: "is not empty" }`                              |
| `SiretFilter`           | `clearLabel`            | `"Clear"`                                                                                                     |
| `SiretFilter`           | `operatorLabel`         | `"Condition"`                                                                                                 |
| `SiretFilter`           | `operatorLabels`        | `{ is: "is", isNot: "is not", isEmpty: "is empty", isNotEmpty: "is not empty" }`                              |
| `SplitView`             | `backLabel`             | `"Back"`                                                                                                      |
| `SplitView`             | `nextLabel`             | `"Next item"`                                                                                                 |
| `SplitView`             | `previousLabel`         | `"Previous item"`                                                                                             |
| `SplitView`             | `shortcutsGroup`        | `"List"`                                                                                                      |
| `StatusMenu`            | `confirmLabel`          | `` (label) => `Move to ${label}` ``                                                                           |
| `StatusMenu`            | `errorMessage`          | `"That didn't work. Try again."`                                                                              |
| `StatusMenu`            | `targetLabel`           | `` (label) => `Status: ${label}` ``                                                                           |
| `StepFlow`              | `backLabel`             | `"Back"`                                                                                                      |
| `StepFlow`              | `errorMessage`          | `"That didn't work. Try again."`                                                                              |
| `StepFlow`              | `finishLabel`           | `"Finish"`                                                                                                    |
| `StepFlow`              | `nextLabel`             | `"Next"`                                                                                                      |
| `StepGraph`             | `fitLabel`              | `"Fit in view"`                                                                                               |
| `StepGraph`             | `zoomInLabel`           | `"Zoom in"`                                                                                                   |
| `StepGraph`             | `zoomOutLabel`          | `"Zoom out"`                                                                                                  |
| `TenantSwitcher`        | `allLabel`              | `"All tenants"`                                                                                               |
| `TenantSwitcher`        | `label`                 | `"Tenants"`                                                                                                   |
| `TenantSwitcher`        | `nothingFoundLabel`     | `"No tenant matches"`                                                                                         |
| `TenantSwitcher`        | `placeholder`           | `"Pick a tenant"`                                                                                             |
| `TenantSwitcher`        | `searchPlaceholder`     | `"Search tenants"`                                                                                            |
| `TextFilter`            | `clearLabel`            | `"Clear"`                                                                                                     |
| `TextFilter`            | `operatorLabel`         | `"Condition"`                                                                                                 |
| `TextFilter`            | `operatorLabels`        | `{ contains: "contains", is: "is", isNot: "is not", isEmpty: "is empty", isNotEmpty: "is not empty" }`        |
| `TimezoneFilter`        | `clearLabel`            | `"Clear"`                                                                                                     |
| `TimezoneFilter`        | `operatorLabel`         | `"Condition"`                                                                                                 |
| `TimezoneFilter`        | `operatorLabels`        | `{ isAnyOf: "is", isNoneOf: "is not", isEmpty: "is empty", isNotEmpty: "is not empty" }`                      |
| `TimezoneSelect`        | `allLabel`              | `"All time zones"`                                                                                            |
| `TimezoneSelect`        | `pinnedLabel`           | `"Pinned"`                                                                                                    |
| `UserChip`              | `apiKeyLabel`           | `"API key"`                                                                                                   |
| `UserChip`              | `systemLabel`           | `"System"`                                                                                                    |
| `UserMenu`              | `colorSchemeLabel`      | `"Theme"`                                                                                                     |
| `UserMenu`              | `darkLabel`             | `"Dark"`                                                                                                      |
| `UserMenu`              | `errorMessage`          | `"That didn't work. Try again."`                                                                              |
| `UserMenu`              | `lightLabel`            | `"Light"`                                                                                                     |
| `UserMenu`              | `shortcutsLabel`        | `"Keyboard shortcuts"`                                                                                        |
| `UserMenu`              | `signOutLabel`          | `"Sign out"`                                                                                                  |
| `UserMenu`              | `systemLabel`           | `"System"`                                                                                                    |
| `UserMenu`              | `targetLabel`           | `` (user) => `Account menu for ${user.name}` ``                                                               |
| `VatNumberFilter`       | `clearLabel`            | `"Clear"`                                                                                                     |
| `VatNumberFilter`       | `operatorLabel`         | `"Condition"`                                                                                                 |
| `VatNumberFilter`       | `operatorLabels`        | `{ is: "is", isNot: "is not", isEmpty: "is empty", isNotEmpty: "is not empty" }`                              |
| `WorkflowGraph`         | `defaultLabel`          | `"Default"`                                                                                                   |
| `WorkflowGraph`         | `fitLabel`              | `"Fit in view"`                                                                                               |
| `WorkflowGraph`         | `stateLabels`           | `the name in words`                                                                                           |
| `WorkflowGraph`         | `zoomInLabel`           | `"Zoom in"`                                                                                                   |
| `WorkflowGraph`         | `zoomOutLabel`          | `"Zoom out"`                                                                                                  |

<!-- text-props:end -->
