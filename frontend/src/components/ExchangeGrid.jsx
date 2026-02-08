import { useMemo, useRef, useCallback, useEffect } from "react";
import { AgGridReact } from "ag-grid-react";
import { ModuleRegistry } from "ag-grid-community";
import { AllCommunityModule } from "ag-grid-community";
import "ag-grid-community/styles/ag-grid.css";
import "ag-grid-community/styles/ag-theme-quartz.css";

ModuleRegistry.registerModules([AllCommunityModule]);

export default function ExchangeGrid({ rows = [], symbols = [], base = "" }) {
  const apiRef = useRef(null);
  const saveTimerRef = useRef(null);
  const isRestoringRef = useRef(false);

  // Persist per base + symbols view
  const storageKey = "fx:gridState:v1";

  useEffect(() => {
  console.log("[Grid] storageKey =", storageKey);
  console.log("[Grid] saved state =", localStorage.getItem(storageKey));
}, []);

  const saveState = useCallback(() => {

      console.log("[Grid] saveState fired", 
    {
      restoring: isRestoringRef.current,
      hasApi: !!apiRef.current,
    });

    if (isRestoringRef.current) return;

  window.clearTimeout(saveTimerRef.current);

  saveTimerRef.current = window.setTimeout(() => {
    const api = apiRef.current;
    if (!api) return;

    const state = {
      // v35: column state lives on api
      columnState: api.getColumnState(),
      filterModel: api.getFilterModel(),
    };

    localStorage.setItem(storageKey, JSON.stringify(state));
    console.log("[Grid] saved ->", storageKey, state);
  }, 150);
}, []);


  const restoreState = useCallback(() => {
      const api = apiRef.current;
      if (!api) return;

      const raw = localStorage.getItem(storageKey);
      if (!raw) return;

      try {
        const parsed = JSON.parse(raw);
        isRestoringRef.current = true;

        if (parsed?.columnState) {
          api.applyColumnState({ state: parsed.columnState, applyOrder: true });
        }

        if (parsed?.filterModel) {
          api.setFilterModel(parsed.filterModel);
          api.onFilterChanged();
        }

      // Allow saving again after restore is finished
      requestAnimationFrame(() => {
        isRestoringRef.current = false;
      });

      console.log("[Grid] restore using key =", storageKey);

    } catch {
      // Ignore corrupted state
    }
  }, [storageKey]);

  // useEffect(() => {
  //   if (apiRef.current) {
  //     requestAnimationFrame(restoreState);
  //   }
  // }, [restoreState]);

  const clearAllFilters = useCallback(() => {
    const api = apiRef.current;
    if (!api) return;
    api.setFilterModel(null);
    saveState();
  }, [saveState]);

  const onGridReady = useCallback((params) => {
    apiRef.current = params.api;
    // Restore after grid is fully ready (columns created)
      requestAnimationFrame(restoreState);
  }, [restoreState]);

  const columnDefs = useMemo(() => {
    const cols = [
      {
        headerName: "Date",
        field: "date",
        filter: "agDateColumnFilter",
        pinned: "left",
        minWidth: 140,
        filterParams: {
          filterOptions: ["equals", "inRange"],
          maxNumConditions: 1,
          suppressAndOrCondition: true,
          comparator: (filterDate, cellValue) => {
            const cellDate = new Date(cellValue);
            if (cellDate < filterDate) return -1;
            if (cellDate > filterDate) return 1;
            return 0;
          },
        },
      },
    ];

    for (const sym of symbols) {
      cols.push({
        headerName: sym,
        field: sym,
        filter: "agNumberColumnFilter",
        minWidth: 120,
        valueFormatter: (p) => (p.value == null ? "" : Number(p.value).toFixed(5)),
        filterParams: {
          filterOptions: [
            "equals",
            "greaterThan",
            "greaterThanOrEqual",
            "lessThan",
            "lessThanOrEqual",
            "inRange",
          ],
          maxNumConditions: 1,
          suppressAndOrCondition: true,
        },
      });
    }

    return cols;
  }, [symbols]);

  const defaultColDef = useMemo(
    () => ({
      resizable: true,
      filter: true,
      floatingFilter: true,
      sortable: true,
    }),
    []
  );

  return (
    <div className="card cardPad"> 
      <div className="cardHeader">
        <div>
          <div className="cardTitle">Table</div> 
          <div className="cardDesc">Sortable columns, filters, persisted view.</div> 
        </div>

        <button className="btn btnPrimary" onClick={clearAllFilters}> 
          Clear all filters
        </button>
      </div>

        <div className="agWrap">
          <div className="ag-theme-quartz" style={{ height: 420, width: "100%" }}>
          <AgGridReact
            onGridReady={onGridReady}
            onFirstDataRendered={() => requestAnimationFrame(restoreState)}
            rowData={rows}
            columnDefs={columnDefs}
            defaultColDef={defaultColDef}
            pagination
            paginationPageSize={25}
            onFilterChanged={saveState}
            onFilterModified={saveState}
            onColumnMoved={saveState}
            onColumnPinned={saveState}
            onColumnResized={saveState}
            onSortChanged={saveState}
          />
          </div>
        </div>

      <div className="helper" style={{ marginTop: 10 }}>
        Tip: table settings persist after refresh.
      </div>
    </div>
  );
}
