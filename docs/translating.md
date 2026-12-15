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

| Component                 | Prop                      | Default                                                                                                                                                 |
| ------------------------- | ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ActivityTimeline`        | `errorMessage`            | `"That didn't work. Try again."`                                                                                                                        |
| `ActivityTimeline`        | `loadingLabel`            | `"Loading"`                                                                                                                                             |
| `ActivityTimeline`        | `loadMoreLabel`           | `"Load more"`                                                                                                                                           |
| `ActivityTimeline`        | `showChangesLabel`        | `` (count, formatted) => count === 1 ? "Show the change" : `Show ${formatted} changes` ``                                                               |
| `AddressFilter`           | `clearLabel`              | `"Clear"`                                                                                                                                               |
| `AddressFilter`           | `operatorLabel`           | `"Condition"`                                                                                                                                           |
| `AddressFilter`           | `operatorLabels`          | `{ contains: "contains", isEmpty: "is empty", isNotEmpty: "is not empty" }`                                                                             |
| `AddressInput`            | `cityLabel`               | `"City"`                                                                                                                                                |
| `AddressInput`            | `countryLabel`            | `"Country"`                                                                                                                                             |
| `AddressInput`            | `line1Label`              | `"Address"`                                                                                                                                             |
| `AddressInput`            | `line2Label`              | `"Address line 2"`                                                                                                                                      |
| `AddressInput`            | `postalCodeLabel`         | `"Postal code"`                                                                                                                                         |
| `AddressInput`            | `regionLabel`             | `"Region"`                                                                                                                                              |
| `AdvancedFilterBuilder`   | `addConditionLabel`       | `"Add condition"`                                                                                                                                       |
| `AdvancedFilterBuilder`   | `addGroupLabel`           | `"Add group"`                                                                                                                                           |
| `AdvancedFilterBuilder`   | `andLabel`                | `"and"`                                                                                                                                                 |
| `AdvancedFilterBuilder`   | `conjunctionLabel`        | `"Match"`                                                                                                                                               |
| `AdvancedFilterBuilder`   | `fieldLabel`              | `"Field"`                                                                                                                                               |
| `AdvancedFilterBuilder`   | `orLabel`                 | `"or"`                                                                                                                                                  |
| `AdvancedFilterBuilder`   | `removeConditionLabel`    | `"Remove condition"`                                                                                                                                    |
| `AdvancedFilterBuilder`   | `removeGroupLabel`        | `"Remove group"`                                                                                                                                        |
| `AdvancedFilterBuilder`   | `whereLabel`              | `"Where"`                                                                                                                                               |
| `AppFrame`                | `bottomNavigationLabel`   | `"Secondary navigation"`                                                                                                                                |
| `AppFrame`                | `closeNavigationLabel`    | `"Close navigation"`                                                                                                                                    |
| `AppFrame`                | `collapseLabel`           | `"Collapse sidebar"`                                                                                                                                    |
| `AppFrame`                | `expandLabel`             | `"Expand sidebar"`                                                                                                                                      |
| `AppFrame`                | `openNavigationLabel`     | `"Open navigation"`                                                                                                                                     |
| `AppFrame`                | `resizeLabel`             | `"Resize sidebar"`                                                                                                                                      |
| `AppFrame`                | `searchLabel`             | `"Search"`                                                                                                                                              |
| `AppFrame`                | `shortcutDescription`     | `"Collapse or expand the sidebar"`                                                                                                                      |
| `AppFrame`                | `sidebarLabel`            | `"Sidebar"`                                                                                                                                             |
| `AsyncState`              | `clearFiltersLabel`       | `"Clear filters"`                                                                                                                                       |
| `AsyncState`              | `emptyTitle`              | `"Nothing here yet"`                                                                                                                                    |
| `AsyncState`              | `errorTitle`              | `"This didn't load"`                                                                                                                                    |
| `AsyncState`              | `noMatchDescription`      | `"Try other filters."`                                                                                                                                  |
| `AsyncState`              | `noMatchTitle`            | `"Nothing matches"`                                                                                                                                     |
| `AsyncState`              | `retryLabel`              | `"Retry"`                                                                                                                                               |
| `AuditLog`                | `actionLabel`             | `"Action"`                                                                                                                                              |
| `AuditLog`                | `actionsLabel`            | `"Actions"`                                                                                                                                             |
| `AuditLog`                | `actorLabel`              | `"Actor"`                                                                                                                                               |
| `AuditLog`                | `changesLabel`            | `"Changes"`                                                                                                                                             |
| `AuditLog`                | `dateLabel`               | `"Date"`                                                                                                                                                |
| `AuditLog`                | `moreActionsLabel`        | `"More actions"`                                                                                                                                        |
| `AuditLog`                | `noMatchText`             | `"Nothing matches these filters"`                                                                                                                       |
| `AuditLog`                | `showChangesLabel`        | `` (count, formatted) => count === 1 ? "Show the change" : `Show ${formatted} changes` ``                                                               |
| `AuditLog`                | `sourceLabel`             | `"Source"`                                                                                                                                              |
| `AuditLog`                | `targetLabel`             | `"Target"`                                                                                                                                              |
| `AutosaveStatus`          | `failedLabel`             | `"Couldn't save"`                                                                                                                                       |
| `AutosaveStatus`          | `retryLabel`              | `"Retry"`                                                                                                                                               |
| `AutosaveStatus`          | `savedLabel`              | `"Saved"`                                                                                                                                               |
| `AutosaveStatus`          | `savingLabel`             | `"Saving…"`                                                                                                                                             |
| `BooleanFilter`           | `anyLabel`                | `"Any"`                                                                                                                                                 |
| `BooleanFilter`           | `clearLabel`              | `"Clear"`                                                                                                                                               |
| `BooleanFilter`           | `noLabel`                 | `"No"`                                                                                                                                                  |
| `BooleanFilter`           | `yesLabel`                | `"Yes"`                                                                                                                                                 |
| `BulkEditor`              | `applyLabel`              | `` (count, formatted) => `Update ${formatted}` ``                                                                                                       |
| `BulkEditor`              | `cancelLabel`             | `"Cancel"`                                                                                                                                              |
| `BulkEditor`              | `closeLabel`              | `"Close"`                                                                                                                                               |
| `BulkEditor`              | `errorMessage`            | `"That didn't work. Try again."`                                                                                                                        |
| `BulkEditor`              | `fieldLabel`              | `"Field"`                                                                                                                                               |
| `BulkEditor`              | `moreLabel`               | `` (count, formatted) => `And ${formatted} more` ``                                                                                                     |
| `BulkEditor`              | `title`                   | `` (count, formatted) => `Edit ${formatted} selected` ``                                                                                                |
| `BulkEditor`              | `unchangedLabel`          | `` (count, formatted) => `${formatted} already ${count === 1 ? "has" : "have"} this value` ``                                                           |
| `BulkEditor`              | `valueLabel`              | `"New value"`                                                                                                                                           |
| `ColumnsMenu`             | `label`                   | `"Columns"`                                                                                                                                             |
| `ColumnsMenu`             | `movedLabel`              | `` (column, position, count) => `${column} moved to position ${position} of ${count}` ``                                                                |
| `ColumnsMenu`             | `moveHint`                | `"Drag, or press the up and down arrow keys"`                                                                                                           |
| `ColumnsMenu`             | `moveLabel`               | `` (column) => `Move ${column}` ``                                                                                                                      |
| `ColumnsMenu`             | `resetLabel`              | `"Reset columns"`                                                                                                                                       |
| `CommandPalette`          | `calculatorHint`          | `"Type a calculation with +, −, *, / and parentheses"`                                                                                                  |
| `CommandPalette`          | `calculatorLabel`         | `"Calculator"`                                                                                                                                          |
| `CommandPalette`          | `copyFailedLabel`         | `"Couldn't copy the result"`                                                                                                                            |
| `CommandPalette`          | `copyResultLabel`         | `"Copy the result"`                                                                                                                                     |
| `CommandPalette`          | `navigationLabel`         | `"Go to"`                                                                                                                                               |
| `CommandPalette`          | `nothingFoundLabel`       | `` (query) => `Nothing matches "${query}"` ``                                                                                                           |
| `CommandPalette`          | `placeholder`             | `"Search or run a command"`                                                                                                                             |
| `CommandPalette`          | `recentLabel`             | `"Recent"`                                                                                                                                              |
| `CommandPalette`          | `recordsLabel`            | `"Records"`                                                                                                                                             |
| `CommandPalette`          | `searchingLabel`          | `"Searching"`                                                                                                                                           |
| `CommandPalette`          | `shortcutDescription`     | `"Open the command palette"`                                                                                                                            |
| `CommandPalette`          | `shortcutsLabel`          | `"Keyboard shortcuts"`                                                                                                                                  |
| `CommandPalette`          | `thenLabel`               | `"then"`                                                                                                                                                |
| `CommandPalette`          | `unknownVariableLabel`    | `` (name) => `No variable is called @${name}` ``                                                                                                        |
| `CommandPalette`          | `variablesLabel`          | `"Variables"`                                                                                                                                           |
| `CommentsThread`          | `actionsLabel`            | `"Comment actions"`                                                                                                                                     |
| `CommentsThread`          | `cancelLabel`             | `"Cancel"`                                                                                                                                              |
| `CommentsThread`          | `deleteLabel`             | `"Delete comment"`                                                                                                                                      |
| `CommentsThread`          | `editedLabel`             | `"edited"`                                                                                                                                              |
| `CommentsThread`          | `editLabel`               | `"Edit comment"`                                                                                                                                        |
| `CommentsThread`          | `errorMessage`            | `"That didn't work. Try again."`                                                                                                                        |
| `CommentsThread`          | `placeholder`             | `"Leave a comment"`                                                                                                                                     |
| `CommentsThread`          | `saveLabel`               | `"Save"`                                                                                                                                                |
| `CommentsThread`          | `submitLabel`             | `"Comment"`                                                                                                                                             |
| `ConfirmAction`           | `cancelLabel`             | `"Cancel"`                                                                                                                                              |
| `ConfirmAction`           | `closeLabel`              | `"Close"`                                                                                                                                               |
| `ConfirmAction`           | `errorMessage`            | `"That didn't work. Try again."`                                                                                                                        |
| `ConfirmAction`           | `invalidError`            | `"Invalid value"`                                                                                                                                       |
| `ConfirmAction`           | `phraseLabel`             | `` (phrase) => `Type "${phrase}" to confirm` ``                                                                                                         |
| `ConfirmAction`           | `reasonLabel`             | `"Reason"`                                                                                                                                              |
| `ConfirmAction`           | `requiredError`           | `"Required"`                                                                                                                                            |
| `CopyField`               | `copiedLabel`             | `"Copied"`                                                                                                                                              |
| `CopyField`               | `copyLabel`               | `"Copy"`                                                                                                                                                |
| `CopyField`               | `failedLabel`             | `"Couldn't copy"`                                                                                                                                       |
| `CopyableText`            | `copiedLabel`             | `"Copied"`                                                                                                                                              |
| `CopyableText`            | `copyLabel`               | `"Copy"`                                                                                                                                                |
| `CopyableText`            | `failedLabel`             | `"Couldn't copy"`                                                                                                                                       |
| `CountryFilter`           | `clearLabel`              | `"Clear"`                                                                                                                                               |
| `CountryFilter`           | `operatorLabel`           | `"Condition"`                                                                                                                                           |
| `CountryFilter`           | `operatorLabels`          | `{ isAnyOf: "is", isNoneOf: "is not", isEmpty: "is empty", isNotEmpty: "is not empty" }`                                                                |
| `CountrySelect`           | `allLabel`                | `"All countries"`                                                                                                                                       |
| `CountrySelect`           | `pinnedLabel`             | `"Pinned"`                                                                                                                                              |
| `CurrencyFilter`          | `clearLabel`              | `"Clear"`                                                                                                                                               |
| `CurrencyFilter`          | `operatorLabel`           | `"Condition"`                                                                                                                                           |
| `CurrencyFilter`          | `operatorLabels`          | `{ isAnyOf: "is", isNoneOf: "is not", isEmpty: "is empty", isNotEmpty: "is not empty" }`                                                                |
| `CurrencySelect`          | `allLabel`                | `"All currencies"`                                                                                                                                      |
| `CurrencySelect`          | `pinnedLabel`             | `"Pinned"`                                                                                                                                              |
| `Dashboard`               | `errorMessage`            | `"Couldn't refresh. Try again."`                                                                                                                        |
| `Dashboard`               | `refreshLabel`            | `"Refresh"`                                                                                                                                             |
| `Dashboard`               | `resetLabel`              | `"Reset"`                                                                                                                                               |
| `Dashboard`               | `updatedLabel`            | `"Updated"`                                                                                                                                             |
| `DateFilter`              | `clearLabel`              | `"Clear"`                                                                                                                                               |
| `DateFilter`              | `placeholder`             | `"Any date"`                                                                                                                                            |
| `DateRangeInput`          | `clearLabel`              | `"Clear"`                                                                                                                                               |
| `DateRangeInput`          | `fromLabel`               | `"From"`                                                                                                                                                |
| `DateRangeInput`          | `toLabel`                 | `"To"`                                                                                                                                                  |
| `DateRangePicker`         | `fromLabel`               | `"From"`                                                                                                                                                |
| `DateRangePicker`         | `toLabel`                 | `"To"`                                                                                                                                                  |
| `DevTools`                | `label`                   | `"Developer tools"`                                                                                                                                     |
| `DiffView`                | `afterLabel`              | `"After"`                                                                                                                                               |
| `DiffView`                | `beforeLabel`             | `"Before"`                                                                                                                                              |
| `DiffView`                | `fieldLabel`              | `"Field"`                                                                                                                                               |
| `DiffView`                | `showAllLabel`            | `"Show all"`                                                                                                                                            |
| `DiffView`                | `showLessLabel`           | `"Show less"`                                                                                                                                           |
| `DurationFilter`          | `clearLabel`              | `"Clear"`                                                                                                                                               |
| `DurationFilter`          | `maxLabel`                | `"Max"`                                                                                                                                                 |
| `DurationFilter`          | `minLabel`                | `"Min"`                                                                                                                                                 |
| `DurationFilter`          | `operatorLabel`           | `"Condition"`                                                                                                                                           |
| `DurationFilter`          | `operatorLabels`          | `{ is: "=", greaterThan: ">", lessThan: "<", between: "↔", isEmpty: "is empty", isNotEmpty: "is not empty" }`                                           |
| `DurationInput`           | `unitLabel`               | `"Unit"`                                                                                                                                                |
| `EntityMultiSelect`       | `createLabel`             | `"Create "{query}""`                                                                                                                                    |
| `EntityMultiSelect`       | `emptyLabel`              | `"Type to search"`                                                                                                                                      |
| `EntityMultiSelect`       | `nothingFoundLabel`       | `"Nothing matches "{query}""`                                                                                                                           |
| `EntityMultiSelect`       | `recentLabel`             | `"Recent"`                                                                                                                                              |
| `EntityMultiSelect`       | `searchingLabel`          | `"Searching"`                                                                                                                                           |
| `EntitySelect`            | `clearLabel`              | `"Clear"`                                                                                                                                               |
| `EntitySelect`            | `createLabel`             | `"Create "{query}""`                                                                                                                                    |
| `EntitySelect`            | `emptyLabel`              | `"Type to search"`                                                                                                                                      |
| `EntitySelect`            | `nothingFoundLabel`       | `"Nothing matches "{query}""`                                                                                                                           |
| `EntitySelect`            | `recentLabel`             | `"Recent"`                                                                                                                                              |
| `EntitySelect`            | `searchingLabel`          | `"Searching"`                                                                                                                                           |
| `EnumFilter`              | `clearLabel`              | `"Clear"`                                                                                                                                               |
| `EnumFilter`              | `operatorLabel`           | `"Condition"`                                                                                                                                           |
| `EnumFilter`              | `operatorLabels`          | `{ isAnyOf: "is", isNoneOf: "is not", isEmpty: "is empty", isNotEmpty: "is not empty" }`                                                                |
| `ExportDialog`            | `cancelLabel`             | `"Cancel"`                                                                                                                                              |
| `ExportDialog`            | `closeLabel`              | `"Close"`                                                                                                                                               |
| `ExportDialog`            | `columnsLabel`            | `"Columns"`                                                                                                                                             |
| `ExportDialog`            | `downloadLabel`           | `"Download CSV"`                                                                                                                                        |
| `ExportDialog`            | `errorMessage`            | `"That didn't work. Try again."`                                                                                                                        |
| `ExportDialog`            | `matchingLabel`           | `` (count, formatted) => `All matching (${formatted})` ``                                                                                               |
| `ExportDialog`            | `rowsLabel`               | `"Rows"`                                                                                                                                                |
| `ExportDialog`            | `selectedLabel`           | `` (count, formatted) => `Selected (${formatted})` ``                                                                                                   |
| `ExportDialog`            | `title`                   | `` (count, formatted) => `Export ${formatted} ${count === 1 ? "row" : "rows"}` ``                                                                       |
| `FileList`                | `downloadLabel`           | `"Download"`                                                                                                                                            |
| `FileList`                | `emptyLabel`              | `"No files yet"`                                                                                                                                        |
| `FileList`                | `errorMessage`            | `"That didn't work. Try again."`                                                                                                                        |
| `FileList`                | `rejectLabel`             | `` (names) => `Can't add ${names}` ``                                                                                                                   |
| `FileList`                | `removeLabel`             | `` (name) => `Remove ${name}` ``                                                                                                                        |
| `FileList`                | `uploadLabel`             | `"Add files"`                                                                                                                                           |
| `FilePreview`             | `downloadLabel`           | `"Download"`                                                                                                                                            |
| `FilePreview`             | `labels`                  | `DEFAULT_LABELS`                                                                                                                                        |
| `FilePreview`             | `openLabel`               | `"Open in a new tab"`                                                                                                                                   |
| `FilePreview`             | `unsupportedLabel`        | `"This file has no preview"`                                                                                                                            |
| `FilterBar`               | `addLabel`                | `"Add filter"`                                                                                                                                          |
| `FilterBar`               | `advancedLabel`           | `"Advanced"`                                                                                                                                            |
| `FilterBar`               | `clearAllLabel`           | `"Clear filters"`                                                                                                                                       |
| `FilterBar`               | `lockedLabel`             | `"Locked"`                                                                                                                                              |
| `FilterBar`               | `searchPlaceholder`       | `"Search"`                                                                                                                                              |
| `IbanFilter`              | `clearLabel`              | `"Clear"`                                                                                                                                               |
| `IbanFilter`              | `operatorLabel`           | `"Condition"`                                                                                                                                           |
| `IbanFilter`              | `operatorLabels`          | `{ is: "is", isNot: "is not", isEmpty: "is empty", isNotEmpty: "is not empty" }`                                                                        |
| `InfiniteFeed`            | `errorMessage`            | `"That didn't work. Try again."`                                                                                                                        |
| `InfiniteFeed`            | `loadingLabel`            | `"Loading"`                                                                                                                                             |
| `InfiniteFeed`            | `loadMoreLabel`           | `"Load more"`                                                                                                                                           |
| `InlineEdit`              | `editLabel`               | `` (label) => `Edit ${label}` ``                                                                                                                        |
| `KanbanBoard`             | `errorMessage`            | `"That didn't work. Try again."`                                                                                                                        |
| `KanbanBoard`             | `movedLabel`              | `` (column) => `Moved to ${column}` ``                                                                                                                  |
| `KanbanBoard`             | `moveHint`                | `"Drag, or press the left and right arrow keys"`                                                                                                        |
| `KanbanBoard`             | `nextLabel`               | `"Move the card to the next column"`                                                                                                                    |
| `KanbanBoard`             | `previousLabel`           | `"Move the card to the previous column"`                                                                                                                |
| `KanbanBoard`             | `shortcutsGroup`          | `"Board"`                                                                                                                                               |
| `LanguageFilter`          | `clearLabel`              | `"Clear"`                                                                                                                                               |
| `LanguageFilter`          | `operatorLabel`           | `"Condition"`                                                                                                                                           |
| `LanguageFilter`          | `operatorLabels`          | `{ isAnyOf: "is", isNoneOf: "is not", isEmpty: "is empty", isNotEmpty: "is not empty" }`                                                                |
| `LanguageSelect`          | `allLabel`                | `"All languages"`                                                                                                                                       |
| `LanguageSelect`          | `pinnedLabel`             | `"Pinned"`                                                                                                                                              |
| `MetricCard`              | `emptyTitle`              | `"Nothing here yet"`                                                                                                                                    |
| `MetricCard`              | `errorTitle`              | `"This didn't load"`                                                                                                                                    |
| `MetricCard`              | `linkLabel`               | `"View all"`                                                                                                                                            |
| `MetricCard`              | `retryLabel`              | `"Retry"`                                                                                                                                               |
| `MoneyFilter`             | `clearLabel`              | `"Clear"`                                                                                                                                               |
| `MoneyFilter`             | `maxLabel`                | `"Max"`                                                                                                                                                 |
| `MoneyFilter`             | `minLabel`                | `"Min"`                                                                                                                                                 |
| `MoneyFilter`             | `operatorLabel`           | `"Condition"`                                                                                                                                           |
| `MoneyFilter`             | `operatorLabels`          | `{ is: "=", greaterThan: ">", lessThan: "<", between: "↔", isEmpty: "is empty", isNotEmpty: "is not empty" }`                                           |
| `MoneyInput`              | `currencyLabel`           | `"Currency"`                                                                                                                                            |
| `NumberFilter`            | `clearLabel`              | `"Clear"`                                                                                                                                               |
| `NumberFilter`            | `maxLabel`                | `"Max"`                                                                                                                                                 |
| `NumberFilter`            | `minLabel`                | `"Min"`                                                                                                                                                 |
| `NumberFilter`            | `operatorLabel`           | `"Condition"`                                                                                                                                           |
| `NumberFilter`            | `operatorLabels`          | `{ is: "=", greaterThan: ">", lessThan: "<", between: "↔", isEmpty: "is empty", isNotEmpty: "is not empty" }`                                           |
| `PageHeader`              | `breadcrumbsLabel`        | `"Breadcrumbs"`                                                                                                                                         |
| `PageHeader`              | `errorMessage`            | `"That didn't work. Try again."`                                                                                                                        |
| `PageHeader`              | `moreLabel`               | `"More actions"`                                                                                                                                        |
| `RecordDrawer`            | `closeLabel`              | `"Close"`                                                                                                                                               |
| `RecordDrawer`            | `nextLabel`               | `"Next"`                                                                                                                                                |
| `RecordDrawer`            | `positionLabel`           | `` (position, total, formattedPosition, formattedTotal) => `${formattedPosition} of ${formattedTotal}` ``                                               |
| `RecordDrawer`            | `previousLabel`           | `"Previous"`                                                                                                                                            |
| `RecordDrawer`            | `shortcutsGroup`          | `"Record"`                                                                                                                                              |
| `RecordTable`             | `actionsLabel`            | `"Actions"`                                                                                                                                             |
| `RecordTable`             | `detailsTitle`            | `the first column's value`                                                                                                                              |
| `RecordTable`             | `errorMessage`            | `"That didn't work. Try again."`                                                                                                                        |
| `RecordTable`             | `moreActionsLabel`        | `"More actions"`                                                                                                                                        |
| `RecordTable`             | `noMatchText`             | `"Nothing matches these filters"`                                                                                                                       |
| `RelationFilter`          | `clearLabel`              | `"Clear"`                                                                                                                                               |
| `RelationFilter`          | `operatorLabel`           | `"Condition"`                                                                                                                                           |
| `RelationFilter`          | `operatorLabels`          | `{ isAnyOf: "is", isNoneOf: "is not", isEmpty: "is empty", isNotEmpty: "is not empty" }`                                                                |
| `SaveBar`                 | `dirtyLabel`              | `"Unsaved changes"`                                                                                                                                     |
| `SaveBar`                 | `discardLabel`            | `"Discard"`                                                                                                                                             |
| `SaveBar`                 | `saveLabel`               | `"Save"`                                                                                                                                                |
| `SavedViews`              | `cancelLabel`             | `"Cancel"`                                                                                                                                              |
| `SavedViews`              | `defaultLabel`            | `"All"`                                                                                                                                                 |
| `SavedViews`              | `deleteLabel`             | `` (name) => `Delete ${name}` ``                                                                                                                        |
| `SavedViews`              | `errorMessage`            | `"That didn't work. Try again."`                                                                                                                        |
| `SavedViews`              | `modifiedLabel`           | `"Modified"`                                                                                                                                            |
| `SavedViews`              | `moreLabel`               | `"More views"`                                                                                                                                          |
| `SavedViews`              | `nameLabel`               | `"Name"`                                                                                                                                                |
| `SavedViews`              | `saveLabel`               | `"Save as new view"`                                                                                                                                    |
| `SavedViews`              | `submitLabel`             | `"Save"`                                                                                                                                                |
| `SavedViews`              | `updateLabel`             | `` (name) => `Update ${name}` ``                                                                                                                        |
| `SavedViews`              | `viewsLabel`              | `"Views"`                                                                                                                                               |
| `SchemaForm`              | `cancelLabel`             | `"Cancel"`                                                                                                                                              |
| `SchemaForm`              | `errorMessage`            | `"Couldn't save. Try again."`                                                                                                                           |
| `SchemaForm`              | `errorSummaryLabel`       | `` (count, formatted) => count === 1 ? "There's 1 problem" : `There are ${formatted} problems` ``                                                       |
| `SchemaForm`              | `invalidError`            | `"Invalid value"`                                                                                                                                       |
| `SchemaForm`              | `requiredError`           | `"Required"`                                                                                                                                            |
| `SchemaForm`              | `submitLabel`             | `"Create"`                                                                                                                                              |
| `SelectionBar`            | `clearLabel`              | `"Clear selection"`                                                                                                                                     |
| `SelectionBar`            | `countLabel`              | `` (count, formatted) => `${formatted} selected` ``                                                                                                     |
| `SelectionBar`            | `selectAllLabel`          | `` (total, formatted) => `Select all ${formatted}` ``                                                                                                   |
| `SettingsLayout`          | `backLabel`               | `"Settings"`                                                                                                                                            |
| `ShortcutHint`            | `separator`               | `"or"`                                                                                                                                                  |
| `ShortcutsDialog`         | `closeLabel`              | `"Close"`                                                                                                                                               |
| `ShortcutsDialog`         | `shortcutDescription`     | `"Show keyboard shortcuts"`                                                                                                                             |
| `ShortcutsDialog`         | `title`                   | `"Keyboard shortcuts"`                                                                                                                                  |
| `SidebarNav`              | `label`                   | `"Main navigation"`                                                                                                                                     |
| `SirenFilter`             | `clearLabel`              | `"Clear"`                                                                                                                                               |
| `SirenFilter`             | `operatorLabel`           | `"Condition"`                                                                                                                                           |
| `SirenFilter`             | `operatorLabels`          | `{ is: "is", isNot: "is not", isEmpty: "is empty", isNotEmpty: "is not empty" }`                                                                        |
| `SiretFilter`             | `clearLabel`              | `"Clear"`                                                                                                                                               |
| `SiretFilter`             | `operatorLabel`           | `"Condition"`                                                                                                                                           |
| `SiretFilter`             | `operatorLabels`          | `{ is: "is", isNot: "is not", isEmpty: "is empty", isNotEmpty: "is not empty" }`                                                                        |
| `SplitView`               | `backLabel`               | `"Back"`                                                                                                                                                |
| `SplitView`               | `nextLabel`               | `"Next item"`                                                                                                                                           |
| `SplitView`               | `previousLabel`           | `"Previous item"`                                                                                                                                       |
| `SplitView`               | `shortcutsGroup`          | `"List"`                                                                                                                                                |
| `StatusMenu`              | `confirmLabel`            | `` (label) => `Move to ${label}` ``                                                                                                                     |
| `StatusMenu`              | `errorMessage`            | `"That didn't work. Try again."`                                                                                                                        |
| `StatusMenu`              | `targetLabel`             | `` (label) => `Status: ${label}` ``                                                                                                                     |
| `StepGraph`               | `fitLabel`                | `"Fit in view"`                                                                                                                                         |
| `StepGraph`               | `zoomInLabel`             | `"Zoom in"`                                                                                                                                             |
| `StepGraph`               | `zoomOutLabel`            | `"Zoom out"`                                                                                                                                            |
| `StepWizard`              | `backLabel`               | `"Back"`                                                                                                                                                |
| `StepWizard`              | `errorMessage`            | `"That didn't work. Try again."`                                                                                                                        |
| `StepWizard`              | `finishLabel`             | `"Finish"`                                                                                                                                              |
| `StepWizard`              | `nextLabel`               | `"Next"`                                                                                                                                                |
| `SystemBanner`            | `errorMessage`            | `"That didn't work. Try again."`                                                                                                                        |
| `TenantSwitcher`          | `allLabel`                | `"All tenants"`                                                                                                                                         |
| `TenantSwitcher`          | `createLabel`             | `"Create a tenant"`                                                                                                                                     |
| `TenantSwitcher`          | `errorMessage`            | `"That didn't work. Try again."`                                                                                                                        |
| `TenantSwitcher`          | `label`                   | `"Tenants"`                                                                                                                                             |
| `TenantSwitcher`          | `nothingFoundLabel`       | `"No tenant matches"`                                                                                                                                   |
| `TenantSwitcher`          | `placeholder`             | `"Pick a tenant"`                                                                                                                                       |
| `TenantSwitcher`          | `searchPlaceholder`       | `"Search tenants"`                                                                                                                                      |
| `TextFilter`              | `clearLabel`              | `"Clear"`                                                                                                                                               |
| `TextFilter`              | `operatorLabel`           | `"Condition"`                                                                                                                                           |
| `TextFilter`              | `operatorLabels`          | `{ contains: "contains", is: "is", isNot: "is not", isEmpty: "is empty", isNotEmpty: "is not empty" }`                                                  |
| `TimezoneFilter`          | `clearLabel`              | `"Clear"`                                                                                                                                               |
| `TimezoneFilter`          | `operatorLabel`           | `"Condition"`                                                                                                                                           |
| `TimezoneFilter`          | `operatorLabels`          | `{ isAnyOf: "is", isNoneOf: "is not", isEmpty: "is empty", isNotEmpty: "is not empty" }`                                                                |
| `TimezoneSelect`          | `allLabel`                | `"All time zones"`                                                                                                                                      |
| `TimezoneSelect`          | `pinnedLabel`             | `"Pinned"`                                                                                                                                              |
| `UserChip`                | `apiKeyLabel`             | `"API key"`                                                                                                                                             |
| `UserChip`                | `systemLabel`             | `"System"`                                                                                                                                              |
| `UserMenu`                | `colorSchemeLabel`        | `"Theme"`                                                                                                                                               |
| `UserMenu`                | `darkLabel`               | `"Dark"`                                                                                                                                                |
| `UserMenu`                | `errorMessage`            | `"That didn't work. Try again."`                                                                                                                        |
| `UserMenu`                | `lightLabel`              | `"Light"`                                                                                                                                               |
| `UserMenu`                | `shortcutsLabel`          | `"Keyboard shortcuts"`                                                                                                                                  |
| `UserMenu`                | `signOutLabel`            | `"Sign out"`                                                                                                                                            |
| `UserMenu`                | `systemLabel`             | `"System"`                                                                                                                                              |
| `UserMenu`                | `targetLabel`             | `` (user) => `Account menu for ${user.name}` ``                                                                                                         |
| `VatNumberFilter`         | `clearLabel`              | `"Clear"`                                                                                                                                               |
| `VatNumberFilter`         | `operatorLabel`           | `"Condition"`                                                                                                                                           |
| `VatNumberFilter`         | `operatorLabels`          | `{ is: "is", isNot: "is not", isEmpty: "is empty", isNotEmpty: "is not empty" }`                                                                        |
| `WorkflowGraph`           | `defaultLabel`            | `"Default"`                                                                                                                                             |
| `WorkflowGraph`           | `fitLabel`                | `"Fit in view"`                                                                                                                                         |
| `WorkflowGraph`           | `stateLabels`             | `the name in words`                                                                                                                                     |
| `WorkflowGraph`           | `zoomInLabel`             | `"Zoom in"`                                                                                                                                             |
| `WorkflowGraph`           | `zoomOutLabel`            | `"Zoom out"`                                                                                                                                            |
| `AcceptInviteCard`        | `acceptLabel`             | `"Accept the invitation"`                                                                                                                               |
| `AcceptInviteCard`        | `declineLabel`            | `"Decline"`                                                                                                                                             |
| `AcceptInviteCard`        | `emailLabel`              | `"Invited as"`                                                                                                                                          |
| `AcceptInviteCard`        | `errorMessage`            | `"That didn't work. Try again."`                                                                                                                        |
| `AcceptInviteCard`        | `expiredMessage`          | `"This invitation has expired. Ask for a new one."`                                                                                                     |
| `AcceptInviteCard`        | `invitedByLabel`          | `"Invited by"`                                                                                                                                          |
| `AcceptInviteCard`        | `roleLabel`               | `"Role"`                                                                                                                                                |
| `AcceptInviteCard`        | `title`                   | `` (workspace) => `Join ${workspace}` ``                                                                                                                |
| `ApiKeysTable`            | `accessLabel`             | `"Access"`                                                                                                                                              |
| `ApiKeysTable`            | `actionsLabel`            | `"Actions"`                                                                                                                                             |
| `ApiKeysTable`            | `createdLabel`            | `"Created"`                                                                                                                                             |
| `ApiKeysTable`            | `detailsTitle`            | `the first column's value`                                                                                                                              |
| `ApiKeysTable`            | `errorMessage`            | `"That didn't work. Try again."`                                                                                                                        |
| `ApiKeysTable`            | `lastUsedLabel`           | `"Last used"`                                                                                                                                           |
| `ApiKeysTable`            | `moreActionsLabel`        | `"More actions"`                                                                                                                                        |
| `ApiKeysTable`            | `nameLabel`               | `"Name"`                                                                                                                                                |
| `ApiKeysTable`            | `neverLabel`              | `"Never"`                                                                                                                                               |
| `ApiKeysTable`            | `noMatchText`             | `"Nothing matches these filters"`                                                                                                                       |
| `ApiKeysTable`            | `readLabel`               | `"Read"`                                                                                                                                                |
| `ApiKeysTable`            | `revokeConsequence`       | `"Requests that use this key start failing straight away."`                                                                                             |
| `ApiKeysTable`            | `revokeLabel`             | `` (name) => `Revoke ${name}` ``                                                                                                                        |
| `ApiKeysTable`            | `writeLabel`              | `"Read and write"`                                                                                                                                      |
| `ApiScopesPicker`         | `accessLabel`             | `` (scope) => `${scope} access` ``                                                                                                                      |
| `ApiScopesPicker`         | `noneLabel`               | `"No access"`                                                                                                                                           |
| `ApiScopesPicker`         | `readLabel`               | `"Read"`                                                                                                                                                |
| `ApiScopesPicker`         | `writeLabel`              | `"Read and write"`                                                                                                                                      |
| `BillingOverview`         | `changePlanLabel`         | `"Change plan"`                                                                                                                                         |
| `BillingOverview`         | `dueLabel`                | `"Due on"`                                                                                                                                              |
| `BillingOverview`         | `endsLabel`               | `` (date) => `Ends on ${date}` ``                                                                                                                       |
| `BillingOverview`         | `errorMessage`            | `"That didn't work. Try again."`                                                                                                                        |
| `BillingOverview`         | `nextInvoiceLabel`        | `"Next invoice"`                                                                                                                                        |
| `BillingOverview`         | `paymentMethodLabel`      | `"Payment method"`                                                                                                                                      |
| `BillingOverview`         | `priceLabel`              | ``(amount, interval) => interval ? `${amount} / ${interval}` : amount``                                                                                 |
| `BillingOverview`         | `renewsLabel`             | `` (date) => `Renews on ${date}` ``                                                                                                                     |
| `BillingOverview`         | `statusLabels`            | `the status in words`                                                                                                                                   |
| `CancelSubscription`      | `backLabel`               | `"Back"`                                                                                                                                                |
| `CancelSubscription`      | `closeLabel`              | `"Close"`                                                                                                                                               |
| `CancelSubscription`      | `commentLabel`            | `"Anything we could have done better?"`                                                                                                                 |
| `CancelSubscription`      | `confirmLabel`            | `"Cancel subscription"`                                                                                                                                 |
| `CancelSubscription`      | `consequence`             | ``(date) => date ? `You keep access until ${date}. After that, you won't be charged again.` : "Your access ends now, and you won't be charged again."`` |
| `CancelSubscription`      | `continueLabel`           | `"Continue"`                                                                                                                                            |
| `CancelSubscription`      | `errorMessage`            | `"That didn't work. Try again."`                                                                                                                        |
| `CancelSubscription`      | `keepLabel`               | `"Keep my subscription"`                                                                                                                                |
| `CancelSubscription`      | `reasonsLabel`            | `"Why are you cancelling?"`                                                                                                                             |
| `CancelSubscription`      | `title`                   | `"Cancel your subscription"`                                                                                                                            |
| `CheckEmailCard`          | `description`             | `` (email) => `We sent an email to ${email}. Open the link in it to continue.` ``                                                                       |
| `CheckEmailCard`          | `errorMessage`            | `"That didn't work. Try again."`                                                                                                                        |
| `CheckEmailCard`          | `resendCountdownLabel`    | `` (seconds, formattedSeconds) => `Resend in ${formattedSeconds}s` ``                                                                                   |
| `CheckEmailCard`          | `resendLabel`             | `"Resend the email"`                                                                                                                                    |
| `CheckEmailCard`          | `resentMessage`           | `"We sent the email again."`                                                                                                                            |
| `CheckEmailCard`          | `signInLabel`             | `"Back to sign in"`                                                                                                                                     |
| `CheckEmailCard`          | `title`                   | `"Check your email"`                                                                                                                                    |
| `ConnectedAccounts`       | `connectedLabel`          | `(date) => <>Connected {date}</>`                                                                                                                       |
| `ConnectedAccounts`       | `connectLabel`            | `"Connect"`                                                                                                                                             |
| `ConnectedAccounts`       | `connectProviderLabel`    | `` (provider) => `Connect ${provider}` ``                                                                                                               |
| `ConnectedAccounts`       | `disconnectConsequence`   | `"You can't sign in with this account until you connect it again."`                                                                                     |
| `ConnectedAccounts`       | `disconnectLabel`         | `"Disconnect"`                                                                                                                                          |
| `ConnectedAccounts`       | `disconnectTitle`         | `` (provider) => `Disconnect ${provider}` ``                                                                                                            |
| `ConnectedAccounts`       | `errorMessage`            | `"That didn't work. Try again."`                                                                                                                        |
| `ConnectedAccounts`       | `notConnectedLabel`       | `"Not connected"`                                                                                                                                       |
| `CreateApiKey`            | `cancelLabel`             | `"Cancel"`                                                                                                                                              |
| `CreateApiKey`            | `closeLabel`              | `"Close"`                                                                                                                                               |
| `CreateApiKey`            | `createdTitle`            | `"Copy your new key"`                                                                                                                                   |
| `CreateApiKey`            | `createLabel`             | `"Create key"`                                                                                                                                          |
| `CreateApiKey`            | `doneLabel`               | `"Done"`                                                                                                                                                |
| `CreateApiKey`            | `errorMessage`            | `"That didn't work. Try again."`                                                                                                                        |
| `CreateApiKey`            | `nameDescription`         | `"So you can tell keys apart"`                                                                                                                          |
| `CreateApiKey`            | `nameLabel`               | `"Name"`                                                                                                                                                |
| `CreateApiKey`            | `nameTakenMessage`        | `"A key already has this name"`                                                                                                                         |
| `CreateApiKey`            | `scopesLabel`             | `"Access"`                                                                                                                                              |
| `CreateApiKey`            | `secretLabel`             | `"Secret key"`                                                                                                                                          |
| `CreateApiKey`            | `secretWarning`           | `"Copy it now. You won't see it again."`                                                                                                                |
| `CreateApiKey`            | `title`                   | `"Create an API key"`                                                                                                                                   |
| `CreateWebhook`           | `cancelLabel`             | `"Cancel"`                                                                                                                                              |
| `CreateWebhook`           | `closeLabel`              | `"Close"`                                                                                                                                               |
| `CreateWebhook`           | `createdTitle`            | `"Copy the signing secret"`                                                                                                                             |
| `CreateWebhook`           | `createLabel`             | `"Add endpoint"`                                                                                                                                        |
| `CreateWebhook`           | `doneLabel`               | `"Done"`                                                                                                                                                |
| `CreateWebhook`           | `errorMessage`            | `"That didn't work. Try again."`                                                                                                                        |
| `CreateWebhook`           | `eventsLabel`             | `"Events to send"`                                                                                                                                      |
| `CreateWebhook`           | `secretLabel`             | `"Signing secret"`                                                                                                                                      |
| `CreateWebhook`           | `secretWarning`           | `"Copy it now. You won't see it again."`                                                                                                                |
| `CreateWebhook`           | `title`                   | `"Add an endpoint"`                                                                                                                                     |
| `CreateWebhook`           | `urlInvalidMessage`       | `"Enter an https:// address"`                                                                                                                           |
| `CreateWebhook`           | `urlLabel`                | `"Endpoint URL"`                                                                                                                                        |
| `CreateWebhook`           | `urlPlaceholder`          | `"https://example.com/webhooks"`                                                                                                                        |
| `ForgotPasswordCard`      | `description`             | `"Enter your email and we'll send you a link to choose a new password."`                                                                                |
| `ForgotPasswordCard`      | `emailLabel`              | `"Email"`                                                                                                                                               |
| `ForgotPasswordCard`      | `emailPlaceholder`        | `"name@company.com"`                                                                                                                                    |
| `ForgotPasswordCard`      | `errorMessage`            | `"That didn't work. Try again."`                                                                                                                        |
| `ForgotPasswordCard`      | `invalidEmailMessage`     | `"Enter an email address like name@company.com"`                                                                                                        |
| `ForgotPasswordCard`      | `sentDescription`         | `` (email) => `If an account uses ${email}, we sent it a link to choose a new password.` ``                                                             |
| `ForgotPasswordCard`      | `sentTitle`               | `"Check your email"`                                                                                                                                    |
| `ForgotPasswordCard`      | `signInLabel`             | `"Back to sign in"`                                                                                                                                     |
| `ForgotPasswordCard`      | `submitLabel`             | `"Send the link"`                                                                                                                                       |
| `ForgotPasswordCard`      | `title`                   | `"Reset your password"`                                                                                                                                 |
| `InviteMembers`           | `cancelLabel`             | `"Cancel"`                                                                                                                                              |
| `InviteMembers`           | `closeLabel`              | `"Close"`                                                                                                                                               |
| `InviteMembers`           | `emailsDescription`       | `"Paste a list, or press Enter after each address"`                                                                                                     |
| `InviteMembers`           | `emailsLabel`             | `"Email addresses"`                                                                                                                                     |
| `InviteMembers`           | `emailsPlaceholder`       | `"name@company.com"`                                                                                                                                    |
| `InviteMembers`           | `errorMessage`            | `"That didn't work. Try again."`                                                                                                                        |
| `InviteMembers`           | `existingEmailsLabel`     | `` (emails) => `${emails.join(", ")} ${emails.length === 1 ? "is" : "are"} already in the workspace or invited.` ``                                     |
| `InviteMembers`           | `invalidEmailsLabel`      | `` (emails) => `${emails.join(", ")} ${emails.length === 1 ? "isn't an email address" : "aren't email addresses"}.` ``                                  |
| `InviteMembers`           | `overSeatsLabel`          | `"That's 2 seats more than your plan has. Remove some addresses or add seats."`                                                                         |
| `InviteMembers`           | `roleLabel`               | `"Role"`                                                                                                                                                |
| `InviteMembers`           | `seatsLeftLabel`          | `` (left, total, formattedLeft, formattedTotal) => `You'll have ${formattedLeft} of ${formattedLimit} seats left.` ``                                   |
| `InviteMembers`           | `submitLabel`             | `` (count, formatted) => count === 0 ? "Send invites" : count === 1 ? "Send 1 invite" : `Send ${formatted} invites` ``                                  |
| `InviteMembers`           | `title`                   | `"Invite members"`                                                                                                                                      |
| `InvoicesTable`           | `actionsLabel`            | `"Actions"`                                                                                                                                             |
| `InvoicesTable`           | `amountLabel`             | `"Amount"`                                                                                                                                              |
| `InvoicesTable`           | `dateLabel`               | `"Date"`                                                                                                                                                |
| `InvoicesTable`           | `detailsTitle`            | `the first column's value`                                                                                                                              |
| `InvoicesTable`           | `downloadLabel`           | `` (number) => `Download ${number}` ``                                                                                                                  |
| `InvoicesTable`           | `errorMessage`            | `"That didn't work. Try again."`                                                                                                                        |
| `InvoicesTable`           | `moreActionsLabel`        | `"More actions"`                                                                                                                                        |
| `InvoicesTable`           | `noMatchText`             | `"Nothing matches these filters"`                                                                                                                       |
| `InvoicesTable`           | `numberLabel`             | `"Invoice"`                                                                                                                                             |
| `InvoicesTable`           | `statusLabel`             | `"Status"`                                                                                                                                              |
| `InvoicesTable`           | `statusLabels`            | `the status in words`                                                                                                                                   |
| `MembersTable`            | `actionsLabel`            | `"Actions"`                                                                                                                                             |
| `MembersTable`            | `errorMessage`            | `"That didn't work. Try again."`                                                                                                                        |
| `MembersTable`            | `lastActiveLabel`         | `"Last active"`                                                                                                                                         |
| `MembersTable`            | `memberLabel`             | `"Member"`                                                                                                                                              |
| `MembersTable`            | `mfaLabel`                | `"Two-factor"`                                                                                                                                          |
| `MembersTable`            | `mfaOffLabel`             | `"Off"`                                                                                                                                                 |
| `MembersTable`            | `mfaOnLabel`              | `"On"`                                                                                                                                                  |
| `MembersTable`            | `moreActionsLabel`        | `"More actions"`                                                                                                                                        |
| `MembersTable`            | `noMatchText`             | `"Nothing matches these filters"`                                                                                                                       |
| `MembersTable`            | `ownRoleReason`           | `"Someone else has to change your role"`                                                                                                                |
| `MembersTable`            | `removeConsequence`       | `` (name) => `${name} loses access straight away.` ``                                                                                                   |
| `MembersTable`            | `removeLabel`             | `` (name) => `Remove ${name} from the workspace` ``                                                                                                     |
| `MembersTable`            | `resendInviteLabel`       | `` (name) => `Resend the invite of ${name}` ``                                                                                                          |
| `MembersTable`            | `resetMfaConsequence`     | `"They set it up again the next time they sign in."`                                                                                                    |
| `MembersTable`            | `resetMfaLabel`           | `` (name) => `Reset two-factor of ${name}` ``                                                                                                           |
| `MembersTable`            | `revokeInviteConsequence` | `"The link in the email stops working. You can invite them again later."`                                                                               |
| `MembersTable`            | `revokeInviteLabel`       | `` (name) => `Revoke the invite of ${name}` ``                                                                                                          |
| `MembersTable`            | `roleLabel`               | `"Role"`                                                                                                                                                |
| `MembersTable`            | `roleSelectLabel`         | `` (name) => `Role of ${name}` ``                                                                                                                       |
| `MembersTable`            | `statusLabel`             | `"Status"`                                                                                                                                              |
| `MembersTable`            | `statusLabels`            | `{ active: "Active", invited: "Invited", suspended: "Suspended" }`                                                                                      |
| `MembersTable`            | `youLabel`                | `"You"`                                                                                                                                                 |
| `MfaChallengeCard`        | `codeLabel`               | `"Code"`                                                                                                                                                |
| `MfaChallengeCard`        | `description`             | `"Enter the code from your authenticator app."`                                                                                                         |
| `MfaChallengeCard`        | `errorMessage`            | `"That code didn't work. Try again."`                                                                                                                   |
| `MfaChallengeCard`        | `recoveryCodeLabel`       | `"Recovery code"`                                                                                                                                       |
| `MfaChallengeCard`        | `recoveryDescription`     | `"Enter one of the recovery codes you saved when you turned on two-factor authentication."`                                                             |
| `MfaChallengeCard`        | `signInLabel`             | `"Back to sign in"`                                                                                                                                     |
| `MfaChallengeCard`        | `submitLabel`             | `"Verify"`                                                                                                                                              |
| `MfaChallengeCard`        | `title`                   | `"Two-factor authentication"`                                                                                                                           |
| `MfaChallengeCard`        | `useAppLabel`             | `"Use your authenticator app instead"`                                                                                                                  |
| `MfaChallengeCard`        | `useRecoveryLabel`        | `"Use a recovery code instead"`                                                                                                                         |
| `MfaSetup`                | `codeLabel`               | `"Code"`                                                                                                                                                |
| `MfaSetup`                | `errorMessage`            | `"That code didn't work. Try again."`                                                                                                                   |
| `MfaSetup`                | `qrCodeLabel`             | `"QR code for your authenticator app"`                                                                                                                  |
| `MfaSetup`                | `scanDescription`         | `"Open your authenticator app, such as 1Password or Google Authenticator, and scan this code."`                                                         |
| `MfaSetup`                | `scanTitle`               | `"Scan the QR code"`                                                                                                                                    |
| `MfaSetup`                | `secretLabel`             | `"Can't scan it? Enter this key in the app instead"`                                                                                                    |
| `MfaSetup`                | `verifiedMessage`         | `"Two-factor authentication is on."`                                                                                                                    |
| `MfaSetup`                | `verifyDescription`       | `` (length, formattedLength) => `Type the ${formattedLength}-digit code the app shows.` ``                                                              |
| `MfaSetup`                | `verifyLabel`             | `"Verify"`                                                                                                                                              |
| `MfaSetup`                | `verifyTitle`             | `"Enter the code"`                                                                                                                                      |
| `NewPasswordInput`        | `passedLabel`             | `"done"`                                                                                                                                                |
| `NewPasswordInput`        | `pendingLabel`            | `"not yet"`                                                                                                                                             |
| `NotificationPreferences` | `checkboxLabel`           | `` (channel, type) => `${type}, ${channel}` ``                                                                                                          |
| `NotificationPreferences` | `typeLabel`               | `"Notification"`                                                                                                                                        |
| `NotificationPreferences` | `unavailableLabel`        | `"Not available"`                                                                                                                                       |
| `PasskeysList`            | `addLabel`                | `"Add a passkey"`                                                                                                                                       |
| `PasskeysList`            | `createdLabel`            | `(date) => <>Added {date}</>`                                                                                                                           |
| `PasskeysList`            | `emptyLabel`              | `"No passkeys yet"`                                                                                                                                     |
| `PasskeysList`            | `errorMessage`            | `"That didn't work. Try again."`                                                                                                                        |
| `PasskeysList`            | `lastUsedLabel`           | `(date) => <>Last used {date}</>`                                                                                                                       |
| `PasskeysList`            | `nameLabel`               | `"Name"`                                                                                                                                                |
| `PasskeysList`            | `removeConsequence`       | `"You can't sign in with this passkey any more."`                                                                                                       |
| `PasskeysList`            | `removeLabel`             | `` (name) => `Remove ${name}` ``                                                                                                                        |
| `PasskeysList`            | `renameLabel`             | `` (name) => `Rename ${name}` ``                                                                                                                        |
| `PasskeysList`            | `saveLabel`               | `"Save"`                                                                                                                                                |
| `PaymentFailedBanner`     | `errorMessage`            | `"That didn't work. Try again."`                                                                                                                        |
| `PaymentFailedBanner`     | `updatePaymentLabel`      | `"Update payment method"`                                                                                                                               |
| `PaymentMethodCard`       | `addLabel`                | `"Add a payment method"`                                                                                                                                |
| `PaymentMethodCard`       | `brandLabels`             | `Visa, Mastercard, American Express and other common brands`                                                                                            |
| `PaymentMethodCard`       | `cardLabel`               | `` (brand, last4) => `${brand} ending in ${last4}` ``                                                                                                   |
| `PaymentMethodCard`       | `emptyLabel`              | `"No payment method on file"`                                                                                                                           |
| `PaymentMethodCard`       | `errorMessage`            | `"That didn't work. Try again."`                                                                                                                        |
| `PaymentMethodCard`       | `expiredLabel`            | `` (date) => `Expired ${date}` ``                                                                                                                       |
| `PaymentMethodCard`       | `expiresLabel`            | `` (date) => `Expires ${date}` ``                                                                                                                       |
| `PaymentMethodCard`       | `expiresThisMonthLabel`   | `"Expires this month"`                                                                                                                                  |
| `PaymentMethodCard`       | `sepaLabel`               | `` (last4) => `SEPA Direct Debit ending in ${last4}` ``                                                                                                 |
| `PaymentMethodCard`       | `updateLabel`             | `"Update"`                                                                                                                                              |
| `PermissionMatrix`        | `checkboxLabel`           | `` (role, permission) => `${permission}, ${role}` ``                                                                                                    |
| `PermissionMatrix`        | `permissionLabel`         | `"Permission"`                                                                                                                                          |
| `PlanChangeSummary`       | `backLabel`               | `"Back"`                                                                                                                                                |
| `PlanChangeSummary`       | `confirmLabel`            | `"Confirm change"`                                                                                                                                      |
| `PlanChangeSummary`       | `dueTodayLabel`           | `"Due today"`                                                                                                                                           |
| `PlanChangeSummary`       | `errorMessage`            | `"That didn't work. Try again."`                                                                                                                        |
| `PlanChangeSummary`       | `fromLabel`               | `"Current plan"`                                                                                                                                        |
| `PlanChangeSummary`       | `nextRenewalLabel`        | `` (amount, date) => `Then ${amount} on ${date}` ``                                                                                                     |
| `PlanChangeSummary`       | `priceLabel`              | ``(amount, interval) => interval ? `${amount} / ${interval}` : amount``                                                                                 |
| `PlanChangeSummary`       | `toLabel`                 | `"New plan"`                                                                                                                                            |
| `PricingTable`            | `currentLabel`            | `"Current plan"`                                                                                                                                        |
| `PricingTable`            | `customPriceLabel`        | `"Custom"`                                                                                                                                              |
| `PricingTable`            | `errorMessage`            | `"That didn't work. Try again."`                                                                                                                        |
| `PricingTable`            | `freeLabel`               | `"Free"`                                                                                                                                                |
| `PricingTable`            | `selectLabel`             | `` (name) => `Choose ${name}` ``                                                                                                                        |
| `ProfileSection`          | `emailLabel`              | `"Email"`                                                                                                                                               |
| `ProfileSection`          | `errorMessage`            | `"That didn't work. Try again."`                                                                                                                        |
| `ProfileSection`          | `invalidEmailMessage`     | `"Enter an email address like name@company.com"`                                                                                                        |
| `ProfileSection`          | `missingNameMessage`      | `"Enter your name"`                                                                                                                                     |
| `ProfileSection`          | `nameLabel`               | `"Name"`                                                                                                                                                |
| `ProfileSection`          | `removeLabel`             | `"Remove picture"`                                                                                                                                      |
| `ProfileSection`          | `saveLabel`               | `"Save"`                                                                                                                                                |
| `ProfileSection`          | `uploadLabel`             | `"Upload a picture"`                                                                                                                                    |
| `RecoveryCodes`           | `copiedLabel`             | `"Copied"`                                                                                                                                              |
| `RecoveryCodes`           | `copyLabel`               | `"Copy all"`                                                                                                                                            |
| `RecoveryCodes`           | `description`             | `"Each code signs you in once if you lose your authenticator app. Keep them somewhere safe, such as a password manager."`                               |
| `RecoveryCodes`           | `downloadLabel`           | `"Download"`                                                                                                                                            |
| `RecoveryCodes`           | `regenerateConsequence`   | `"Your current codes stop working. Save the new ones before you leave this page."`                                                                      |
| `RecoveryCodes`           | `regenerateLabel`         | `"Regenerate codes"`                                                                                                                                    |
| `ResetPasswordCard`       | `errorMessage`            | `"That didn't work. Try again."`                                                                                                                        |
| `ResetPasswordCard`       | `passwordLabel`           | `"New password"`                                                                                                                                        |
| `ResetPasswordCard`       | `signInLabel`             | `"Back to sign in"`                                                                                                                                     |
| `ResetPasswordCard`       | `submitLabel`             | `"Save the password"`                                                                                                                                   |
| `ResetPasswordCard`       | `title`                   | `"Choose a new password"`                                                                                                                               |
| `ResetPasswordCard`       | `weakPasswordMessage`     | `"Choose a password that meets every rule"`                                                                                                             |
| `RoleEditor`              | `cancelLabel`             | `"Cancel"`                                                                                                                                              |
| `RoleEditor`              | `descriptionLabel`        | `"Description"`                                                                                                                                         |
| `RoleEditor`              | `descriptionPlaceholder`  | `"What the role is for, so people pick the right one"`                                                                                                  |
| `RoleEditor`              | `errorMessage`            | `"That didn't work. Try again."`                                                                                                                        |
| `RoleEditor`              | `nameLabel`               | `"Name"`                                                                                                                                                |
| `RoleEditor`              | `namePlaceholder`         | `"Such as Billing manager"`                                                                                                                             |
| `RoleEditor`              | `nameRequiredMessage`     | `"Give the role a name."`                                                                                                                               |
| `RoleEditor`              | `nameTakenMessage`        | `` (name) => `There's already a role called ${name}.` ``                                                                                                |
| `RoleEditor`              | `newRoleLabel`            | `"New role"`                                                                                                                                            |
| `RoleEditor`              | `permissionLabel`         | `"Permission"`                                                                                                                                          |
| `RoleEditor`              | `permissionsLabel`        | `"Permissions"`                                                                                                                                         |
| `RoleEditor`              | `saveLabel`               | `"Save role"`                                                                                                                                           |
| `RunAttempts`             | `attemptLabel`            | `` (number, formattedNumber) => `Attempt ${formattedNumber}` ``                                                                                         |
| `RunAttempts`             | `statusLabels`            | `the status in words`                                                                                                                                   |
| `RunsTable`               | `actionsLabel`            | `"Actions"`                                                                                                                                             |
| `RunsTable`               | `attemptLabel`            | `"Attempt"`                                                                                                                                             |
| `RunsTable`               | `attemptOfLabel`          | `` (attempt, maxAttempts) => `${attempt} / ${maxAttempts}` ``                                                                                           |
| `RunsTable`               | `cancelConsequence`       | `"It stops where it is and won't be retried."`                                                                                                          |
| `RunsTable`               | `cancelLabel`             | `` (name) => `Cancel ${name}` ``                                                                                                                        |
| `RunsTable`               | `detailsTitle`            | `the first column's value`                                                                                                                              |
| `RunsTable`               | `durationLabel`           | `"Duration"`                                                                                                                                            |
| `RunsTable`               | `errorMessage`            | `"That didn't work. Try again."`                                                                                                                        |
| `RunsTable`               | `moreActionsLabel`        | `"More actions"`                                                                                                                                        |
| `RunsTable`               | `nameLabel`               | `"Run"`                                                                                                                                                 |
| `RunsTable`               | `noMatchText`             | `"Nothing matches these filters"`                                                                                                                       |
| `RunsTable`               | `retryLabel`              | `` (name) => `Retry ${name}` ``                                                                                                                         |
| `RunsTable`               | `startedLabel`            | `"Started"`                                                                                                                                             |
| `RunsTable`               | `statusLabel`             | `"Status"`                                                                                                                                              |
| `RunsTable`               | `statusLabels`            | `the status in words`                                                                                                                                   |
| `SeatsInput`              | `maxLabel`                | `` (max, formatted) => `Your plan allows up to ${formatted} ${max === 1 ? "seat" : "seats"}.` ``                                                        |
| `SeatsInput`              | `totalLabel`              | `` ({ seats, price, total, interval }) => `${seats} × ${price} = ${total}${interval ? ` / ${interval}` : ""}` ``                                        |
| `SeatsInput`              | `usedLabel`               | `` (used, formatted) => `${formatted} ${used === 1 ? "seat is" : "seats are"} in use. Remove members to go lower.` ``                                   |
| `SessionsList`            | `currentLabel`            | `"This device"`                                                                                                                                         |
| `SessionsList`            | `errorMessage`            | `"That didn't work. Try again."`                                                                                                                        |
| `SessionsList`            | `revokeLabel`             | `"Sign out"`                                                                                                                                            |
| `SessionsList`            | `revokeOthersConsequence` | `"Every other device has to sign in again."`                                                                                                            |
| `SessionsList`            | `revokeOthersLabel`       | `"Sign out of all other devices"`                                                                                                                       |
| `SessionsList`            | `revokeSessionLabel`      | `` (session) => `Sign out of ${session.device}` ``                                                                                                      |
| `SignInCard`              | `emailLabel`              | `"Email"`                                                                                                                                               |
| `SignInCard`              | `emailPlaceholder`        | `"name@company.com"`                                                                                                                                    |
| `SignInCard`              | `errorMessage`            | `"That didn't work. Try again."`                                                                                                                        |
| `SignInCard`              | `forgotPasswordLabel`     | `"Forgot password?"`                                                                                                                                    |
| `SignInCard`              | `invalidEmailMessage`     | `"Enter an email address like name@company.com"`                                                                                                        |
| `SignInCard`              | `orLabel`                 | `"or"`                                                                                                                                                  |
| `SignInCard`              | `passwordLabel`           | `"Password"`                                                                                                                                            |
| `SignInCard`              | `providerLabel`           | `` (label) => `Continue with ${label}` ``                                                                                                               |
| `SignInCard`              | `sendLinkLabel`           | `"Email me a sign-in link"`                                                                                                                             |
| `SignInCard`              | `signUpLabel`             | `"Create an account"`                                                                                                                                   |
| `SignInCard`              | `submitLabel`             | `"Sign in"`                                                                                                                                             |
| `SignInCard`              | `title`                   | `"Sign in"`                                                                                                                                             |
| `SignInCard`              | `useLinkLabel`            | `"Email me a link instead"`                                                                                                                             |
| `SignInCard`              | `usePasswordLabel`        | `"Use a password instead"`                                                                                                                              |
| `SignUpCard`              | `emailLabel`              | `"Work email"`                                                                                                                                          |
| `SignUpCard`              | `emailPlaceholder`        | `"name@company.com"`                                                                                                                                    |
| `SignUpCard`              | `errorMessage`            | `"That didn't work. Try again."`                                                                                                                        |
| `SignUpCard`              | `invalidEmailMessage`     | `"Enter an email address like name@company.com"`                                                                                                        |
| `SignUpCard`              | `missingNameMessage`      | `"Enter your name"`                                                                                                                                     |
| `SignUpCard`              | `nameLabel`               | `"Name"`                                                                                                                                                |
| `SignUpCard`              | `orLabel`                 | `"or"`                                                                                                                                                  |
| `SignUpCard`              | `passwordLabel`           | `"Password"`                                                                                                                                            |
| `SignUpCard`              | `providerLabel`           | `` (label) => `Continue with ${label}` ``                                                                                                               |
| `SignUpCard`              | `signInLabel`             | `"I already have an account"`                                                                                                                           |
| `SignUpCard`              | `submitLabel`             | `"Create account"`                                                                                                                                      |
| `SignUpCard`              | `title`                   | `"Create your account"`                                                                                                                                 |
| `SignUpCard`              | `weakPasswordMessage`     | `"Choose a password that meets every rule"`                                                                                                             |
| `TrialEndingBanner`       | `choosePlanLabel`         | `"Choose a plan"`                                                                                                                                       |
| `TrialEndingBanner`       | `errorMessage`            | `"That didn't work. Try again."`                                                                                                                        |
| `UpgradeGate`             | `description`             | `"Upgrade your plan to use this feature."`                                                                                                              |
| `UpgradeGate`             | `errorMessage`            | `"That didn't work. Try again."`                                                                                                                        |
| `UpgradeGate`             | `title`                   | `` (plan) => `Available on ${plan}` ``                                                                                                                  |
| `UpgradeGate`             | `upgradeLabel`            | `"Upgrade"`                                                                                                                                             |
| `UsageMeter`              | `unlimitedLabel`          | `` (used, formatted) => `${formatted} · Unlimited` ``                                                                                                   |
| `UsageMeter`              | `usedLabel`               | `` (used, limit, formattedUsed, formattedLimit) => `${formattedUsed} / ${formattedLimit}` ``                                                            |
| `WebhookDeliveries`       | `attemptLabel`            | `"Attempt"`                                                                                                                                             |
| `WebhookDeliveries`       | `backLabel`               | `"Back"`                                                                                                                                                |
| `WebhookDeliveries`       | `durationLabel`           | `"Duration"`                                                                                                                                            |
| `WebhookDeliveries`       | `errorMessage`            | `"That didn't work. Try again."`                                                                                                                        |
| `WebhookDeliveries`       | `eventLabel`              | `"Event"`                                                                                                                                               |
| `WebhookDeliveries`       | `nextLabel`               | `"Next item"`                                                                                                                                           |
| `WebhookDeliveries`       | `nextRetryLabel`          | `"Next retry"`                                                                                                                                          |
| `WebhookDeliveries`       | `previousLabel`           | `"Previous item"`                                                                                                                                       |
| `WebhookDeliveries`       | `replayLabel`             | `"Send again"`                                                                                                                                          |
| `WebhookDeliveries`       | `requestLabel`            | `"Request"`                                                                                                                                             |
| `WebhookDeliveries`       | `responseLabel`           | `"Response"`                                                                                                                                            |
| `WebhookDeliveries`       | `sentLabel`               | `"Sent"`                                                                                                                                                |
| `WebhookDeliveries`       | `shortcutsGroup`          | `"List"`                                                                                                                                                |
| `WebhookDeliveries`       | `statusLabel`             | `"Status"`                                                                                                                                              |
| `WebhookDeliveries`       | `statusLabels`            | `the status in words`                                                                                                                                   |
| `WebhooksTable`           | `actionsLabel`            | `"Actions"`                                                                                                                                             |
| `WebhooksTable`           | `allEventsLabel`          | `"All events"`                                                                                                                                          |
| `WebhooksTable`           | `detailsTitle`            | `the first column's value`                                                                                                                              |
| `WebhooksTable`           | `disabledLabel`           | `"Disabled"`                                                                                                                                            |
| `WebhooksTable`           | `enabledLabel`            | `"Enabled"`                                                                                                                                             |
| `WebhooksTable`           | `endpointLabel`           | `"Endpoint"`                                                                                                                                            |
| `WebhooksTable`           | `errorMessage`            | `"That didn't work. Try again."`                                                                                                                        |
| `WebhooksTable`           | `eventsLabel`             | `"Events"`                                                                                                                                              |
| `WebhooksTable`           | `lastDeliveryLabel`       | `"Last delivery"`                                                                                                                                       |
| `WebhooksTable`           | `moreActionsLabel`        | `"More actions"`                                                                                                                                        |
| `WebhooksTable`           | `moreEventsLabel`         | `` (count, formatted) => `${formatted} more events` ``                                                                                                  |
| `WebhooksTable`           | `neverLabel`              | `"Never"`                                                                                                                                               |
| `WebhooksTable`           | `noMatchText`             | `"Nothing matches these filters"`                                                                                                                       |
| `WebhooksTable`           | `removeConsequence`       | `"It stops receiving events straight away."`                                                                                                            |
| `WebhooksTable`           | `removeLabel`             | `` (url) => `Remove ${url}` ``                                                                                                                          |
| `WebhooksTable`           | `statusLabels`            | `the status in words`                                                                                                                                   |
| `WorkspaceSwitcher`       | `createLabel`             | `"Create a workspace"`                                                                                                                                  |
| `WorkspaceSwitcher`       | `errorMessage`            | `"That didn't work. Try again."`                                                                                                                        |
| `WorkspaceSwitcher`       | `label`                   | `"Workspaces"`                                                                                                                                          |
| `WorkspaceSwitcher`       | `nothingFoundLabel`       | `"No workspace matches"`                                                                                                                                |
| `WorkspaceSwitcher`       | `placeholder`             | `"Pick a workspace"`                                                                                                                                    |
| `WorkspaceSwitcher`       | `searchPlaceholder`       | `"Search workspaces"`                                                                                                                                   |

<!-- text-props:end -->
