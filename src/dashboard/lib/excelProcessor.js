import * as XLSX from 'xlsx';
import { checkRows } from './importData.js';

/** Reads the first sheet of an Excel or CSV file and checks its rows. */
export const processExcelFile = async (file) => {
  const workbook = XLSX.read(new Uint8Array(await file.arrayBuffer()), { type: 'array' });
  return checkRows(XLSX.utils.sheet_to_json(workbook.Sheets[workbook.SheetNames[0]]));
};

export const generateTemplate = () => {
  const template = [
    {
      month: 'January',
      indicator: 'Weight & Height Measured',
      value: 100,
      province: 'Province 1',
      district: 'District A',
    },
    {
      month: 'January',
      indicator: 'Counseling Sessions',
      value: 4500,
      province: 'Province 1',
      district: 'District A',
    },
    {
      month: 'January',
      indicator: 'Treated for Malnutrition',
      value: 50,
      province: 'Province 1',
      district: 'District A',
    },
    {
      month: 'January',
      indicator: 'IFA During ANC',
      value: 250,
      province: 'Province 1',
      district: 'District A',
    },
    {
      month: 'January',
      indicator: 'Nutrition Counseling',
      value: 300,
      province: 'Province 1',
      district: 'District A',
    },
    {
      month: 'January',
      indicator: 'Weight Monitoring',
      value: 75,
      province: 'Province 1',
      district: 'District A',
    },
    {
      month: 'January',
      indicator: 'Districts/Facilities Reporting',
      value: 50,
      province: 'Province 1',
      district: 'District A',
    },
    {
      month: 'January',
      indicator: 'Facilities with IFA Supply',
      value: 45,
      province: 'Province 1',
      district: 'District A',
    },
    {
      month: 'January',
      indicator: 'Supervised Facilities',
      value: 35,
      province: 'Province 1',
      district: 'District A',
    },
    {
      month: 'January',
      indicator: 'Facilities with Ibal Vita',
      value: 40,
      province: 'Province 1',
      district: 'District A',
    },
    {
      month: 'January',
      indicator: 'Prevalence of Stunting',
      value: 24.0,
      province: 'Province 1',
      district: 'District A',
    },
    {
      month: 'January',
      indicator: 'Prevalence of Anaemia',
      value: 34.0,
      province: 'Province 1',
      district: 'District A',
    },
    {
      month: 'January',
      indicator: 'Prevalence of Wasting',
      value: 10.0,
      province: 'Province 1',
      district: 'District A',
    },
    {
      month: 'January',
      indicator: 'Exclusive Breastfeeding',
      value: 60.0,
      province: 'Province 1',
      district: 'District A',
    },
  ];

  const ws = XLSX.utils.json_to_sheet(template);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Template');

  // Generate the Excel file as a blob
  const excelBuffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
  return new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
};
