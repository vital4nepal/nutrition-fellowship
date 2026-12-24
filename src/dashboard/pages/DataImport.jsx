import { t } from '../../i18n/index.js';
import React, { useState } from 'react';
import { useToast } from '../hooks/use-toast';
import PageWrapper from '../components/layout/PageWrapper';
import { usePageTitle } from '../hooks/usePageTitle';
import { Button, buttonVariants } from '../components/ui/button';
import { cn } from '../lib/utils';
import { Card } from '../components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../components/ui/table';
import { Alert, AlertDescription } from '../components/ui/alert';
import { Check, X, AlertCircle, Download, Upload } from 'lucide-react';
import { useData } from '../context/DataContext';
import { downloadFailed } from '../lib/downloadFailed';

const DataImport = () => {
  usePageTitle(t('dataImport'));
  const { toast } = useToast();
  const { importData } = useData();
  const [activeTab, setActiveTab] = useState('upload');
  const [isProcessing, setIsProcessing] = useState(false);
  const [selectedFileName, setSelectedFileName] = useState('');
  const [pendingData, setPendingData] = useState([]);
  const [approvedData, setApprovedData] = useState([]);
  const [rejectedData, setRejectedData] = useState([]);
  const [importHistory, setImportHistory] = useState([
    {
      date: new Date().toLocaleString(),
      fileName: 'sample_nutrition_data.csv',
      recordCount: 22,
      status: 'success'
    }
  ]);
  const [validationErrors, setValidationErrors] = useState([]);

  const handleFileUpload = async (e) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const file = files[0];
    // Without this, a second choice of the same file fires no change event.
    e.target.value = '';

    // Basic file type validation
    if (!/\.(xlsx|xls|csv)$/i.test(file.name)) {
      toast({
        title: t('invalidFileFormat'),
        description: t('pleaseUploadAnExcelOrCSVFile'),
        variant: 'destructive',
      });
      return;
    }

    // Size validation (limit to 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast({
        title: t('fileTooLarge'),
        description: t('pleaseUploadAFileSmallerThan5MB'),
        variant: 'destructive',
      });
      return;
    }

    setIsProcessing(true);
    setValidationErrors([]);
    
    try {
      const { processExcelFile } = await import('../lib/excelProcessor');
      const result = await processExcelFile(file);
      
      if (result.isValid) {
        setPendingData(result.data);
        setApprovedData([]);
        setRejectedData([]);
        setValidationErrors([]);
        setActiveTab('review');
        
        // Add to import history
        setImportHistory(prev => [
          {
            date: new Date().toLocaleString(),
            fileName: file.name,
            recordCount: result.data.length,
            status: 'success'
          },
          ...prev
        ]);
        
        toast({
          title: t('fileProcessedSuccessfully'),
          description: `${result.data.length} records ready for review`,
        });
      } else {
        setValidationErrors(result.errors);
        setActiveTab('upload');
        
        // Add to import history with failed status
        setImportHistory(prev => [
          {
            date: new Date().toLocaleString(),
            fileName: file.name,
            recordCount: 0,
            status: 'failed'
          },
          ...prev
        ]);
        
        toast({
          title: t('validationErrors'),
          description: `${result.errors.length} errors found in the file`,
          variant: 'destructive',
        });
      }
    } catch (error) {
      console.error('Error processing file:', error);
      
      // Add to import history with failed status
      setImportHistory(prev => [
        {
          date: new Date().toLocaleString(),
          fileName: file.name,
          recordCount: 0,
          status: 'failed'
        },
        ...prev
      ]);
      
      toast({
        title: t('errorProcessingFile'),
        description: t('anUnexpectedErrorOccurred'),
        variant: 'destructive',
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDownloadTemplate = async () => {
    try {
      const { generateTemplate } = await import('../lib/excelProcessor');
      const url = URL.createObjectURL(generateTemplate());
      const a = document.createElement('a');
      a.href = url;
      a.download = 'NutritionDataTemplate.xlsx';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch {
      toast(downloadFailed);
    }
  };

  const handleDownloadTestData = async () => {
    try {
      const { downloadTestData } = await import('../lib/testDataGenerator');
      downloadTestData();
    } catch {
      toast(downloadFailed);
    }
  };

  const handleApproveAll = () => {
    setApprovedData([...approvedData, ...pendingData.map(d => ({ ...d, validationStatus: 'approved' }))]);
    setPendingData([]);
    toast({
      title: t('allDataApproved'),
      description: t('theDataHasBeenApprovedAndIs'),
    });
  };

  const handleApproveRow = (index) => {
    const row = pendingData[index];
    setApprovedData([...approvedData, { ...row, validationStatus: 'approved' }]);
    
    const newPendingData = [...pendingData];
    newPendingData.splice(index, 1);
    setPendingData(newPendingData);
    
    toast({
      title: t('rowApproved'),
      description: `Data for ${row.indicator} has been approved`,
    });
  };

  const handleRejectRow = (index) => {
    const row = pendingData[index];
    setRejectedData([...rejectedData, { ...row, validationStatus: 'rejected' }]);
    
    const newPendingData = [...pendingData];
    newPendingData.splice(index, 1);
    setPendingData(newPendingData);
    
    toast({
      title: t('rowRejected'),
      description: `Data for ${row.indicator} has been rejected`,
    });
  };

  const handlePublishData = () => {
    if (approvedData.length === 0) {
      toast({
        title: t('noDataToPublish'),
        description: t('pleaseApproveSomeDataBeforePublishing'),
        variant: 'destructive',
      });
      return;
    }

    try {
      // Import the approved data into the application
      const { applied, skipped } = importData(approvedData);
      const complete = pendingData.length === 0 && rejectedData.length === 0 && skipped.length === 0;

      setImportHistory(prev => [
        {
          date: new Date().toLocaleString(),
          fileName: 'Published Data',
          recordCount: applied,
          status: applied === 0 ? 'failed' : complete ? 'success' : 'partial'
        },
        ...prev
      ]);

      // Rows that still wait for a decision stay in the review list.
      setApprovedData([]);
      setRejectedData([]);

      const notShown = skipped.length > 0 ? `. The dashboard does not show: ${skipped.join(', ')}` : '';
      toast({
        title: applied === 0 ? t('noDataPublished') : t('dataPublished'),
        description: `${applied} records have been imported into the dashboard${notShown}`,
        variant: applied === 0 ? 'destructive' : 'default',
      });

      setActiveTab(pendingData.length > 0 ? 'review' : 'upload');
    } catch (error) {
      console.error('Error publishing data:', error);
      toast({
        title: t('errorPublishingData'),
        description: t('anUnexpectedErrorOccurred'),
        variant: 'destructive',
      });
    }
  };

  return (
    <PageWrapper title={t('dataImport')}>
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList aria-label={t('importSteps')}>
          <TabsTrigger value="upload">{t('uploadData')}</TabsTrigger>
          <TabsTrigger value="review">{t('reviewData')}</TabsTrigger>
          <TabsTrigger value="history">{t('importHistory')}</TabsTrigger>
        </TabsList>
        
        <TabsContent value="upload" className="space-y-6">
          <Card className="p-6">
            <h2 className="mb-4 text-xl text-ink">{t('uploadNutritionData')}</h2>
            <p className="mb-6 text-muted">
              Upload Excel files containing nutrition indicators data. The file should include columns for month, indicator, value, and optionally province and district.
            </p>
            
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="flex-1">
                  {/* sr-only keeps the input focusable, so Enter and Space open the picker */}
                  <input
                    id="nutrition-file"
                    type="file"
                    accept=".xlsx,.xls,.csv"
                    onChange={(e) => {
                      setSelectedFileName(e.target.files?.[0]?.name ?? '');
                      handleFileUpload(e);
                    }}
                    disabled={isProcessing}
                    className="peer sr-only"
                  />
                  <label
                    htmlFor="nutrition-file"
                    className={cn(
                      buttonVariants({ variant: 'default' }),
                      'w-full cursor-pointer sm:w-auto',
                      'peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-green',
                      'peer-disabled:pointer-events-none peer-disabled:opacity-50'
                    )}
                  >
                    <Upload className="mr-2 h-4 w-4" />
                    {t('chooseFile')}
                  </label>
                  <p className="mt-2 text-sm text-muted">
                    {t('acceptedExcelXlsxXlsOrCSVCsv')}
                  </p>
                  {selectedFileName && (
                    <p className="mt-1 text-sm font-medium text-ink break-all" aria-live="polite">
                      {t('selectedFile')} {selectedFileName}
                    </p>
                  )}
                </div>
                <Button
                  variant="outline"
                  onClick={handleDownloadTemplate}
                  className="whitespace-nowrap"
                >
                  <Download className="mr-2 h-4 w-4" />
                  {t('downloadTemplate')}
                </Button>
                <Button 
                  variant="outline"
                  onClick={handleDownloadTestData}
                  className="whitespace-nowrap"
                >
                  <Download className="mr-2 h-4 w-4" />
                  {t('downloadTestData')}
                </Button>
              </div>
              
              {isProcessing && (
                <div className="py-2">
                  <p className="text-sm text-muted" role="status">{t('processingFilePleaseWait')}</p>
                </div>
              )}
              
              {validationErrors.length > 0 && (
                <Alert variant="destructive" className="mt-4">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>
                    <div className="text-sm font-medium mb-2">{t('validationErrorsAlt')}</div>
                    <ul className="text-sm list-disc list-inside">
                      {validationErrors.slice(0, 5).map((error, idx) => (
                        <li key={idx}>
                          {t('row')} {error.row}: {error.message}
                        </li>
                      ))}
                      {validationErrors.length > 5 && (
                        <li>{t('and')} {validationErrors.length - 5} {t('moreErrors')}</li>
                      )}
                    </ul>
                  </AlertDescription>
                </Alert>
              )}
            </div>
          </Card>
          
          <Card className="p-6">
            <h2 className="mb-4 text-xl text-ink">{t('instructions')}</h2>
            <div className="space-y-6 text-muted">
              <div>
                <h3 className="mb-2 font-sans text-base font-semibold text-ink">{t('requiredFields')}</h3>
                <ul className="list-disc space-y-1 pl-5 text-sm">
                  <li>month - Month of data collection (e.g., January, February)</li>
                  <li>indicator - Name of the indicator (e.g., "Children under five measured")</li>
                  <li>value - Numeric value for the indicator</li>
                </ul>
              </div>

              <div>
                <h3 className="mb-2 font-sans text-base font-semibold text-ink">{t('optionalFields')}</h3>
                <ul className="list-disc space-y-1 pl-5 text-sm">
                  <li>province - Province name</li>
                  <li>district - District name</li>
                </ul>
              </div>

              <div>
                <h3 className="mb-2 font-sans text-base font-semibold text-ink">{t('validationRules')}</h3>
                <ul className="list-disc space-y-1 pl-5 text-sm">
                  <li>{t('allRequiredFieldsMustBePresent')}</li>
                  <li>{t('valuesMustBeValidNumbers')}</li>
                  <li>{t('bmiValuesMustBeBetween10And')}</li>
                  <li>{t('birthWeightValuesMustBeBetween0')}</li>
                </ul>
              </div>
            </div>
          </Card>
        </TabsContent>
        
        <TabsContent value="review" className="space-y-6">
          <Card className="p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-xl text-ink">{t('reviewData')}</h2>
              {pendingData.length > 0 && (
                <Button onClick={handleApproveAll}>
                  {t('approveAll')}{pendingData.length})
                </Button>
              )}
            </div>

            {pendingData.length === 0 ? (
              <div className="py-8 text-center text-muted">
                {t('noDataAvailableForReviewUploadA')}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{t('month')}</TableHead>
                      <TableHead>{t('indicator')}</TableHead>
                      <TableHead className="text-right">{t('value')}</TableHead>
                      <TableHead>{t('province')}</TableHead>
                      <TableHead>{t('district')}</TableHead>
                      <TableHead className="text-right">{t('actions')}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {pendingData.map((row, idx) => (
                      <TableRow key={idx}>
                        <TableCell>{row.month}</TableCell>
                        <TableCell>{row.indicator}</TableCell>
                        <TableCell className="text-right font-mono">{row.value.toLocaleString()}</TableCell>
                        <TableCell>{row.province || '-'}</TableCell>
                        <TableCell>{row.district || '-'}</TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Button
                              size="icon"
                              variant="ghost"
                              onClick={() => handleApproveRow(idx)}
                              aria-label={`Approve ${row.indicator}`}
                              className="text-green"
                            >
                              <Check className="h-4 w-4" />
                            </Button>
                            <Button
                              size="icon"
                              variant="ghost"
                              onClick={() => handleRejectRow(idx)}
                              aria-label={`Reject ${row.indicator}`}
                              className="text-danger"
                            >
                              <X className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </Card>
          
          {approvedData.length > 0 && (
            <Card className="p-6">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-xl text-ink">{t('approvedData')}</h2>
                <Button onClick={handlePublishData}>
                  <Upload className="mr-2 h-4 w-4" />
                  {t('publishData')}
                </Button>
              </div>
              
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{t('month')}</TableHead>
                      <TableHead>{t('indicator')}</TableHead>
                      <TableHead className="text-right">{t('value')}</TableHead>
                      <TableHead>{t('province')}</TableHead>
                      <TableHead>{t('district')}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {approvedData.map((row, idx) => (
                      <TableRow key={idx}>
                        <TableCell>{row.month}</TableCell>
                        <TableCell>{row.indicator}</TableCell>
                        <TableCell className="text-right font-mono">{row.value.toLocaleString()}</TableCell>
                        <TableCell>{row.province || '-'}</TableCell>
                        <TableCell>{row.district || '-'}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </Card>
          )}
        </TabsContent>
        
        <TabsContent value="history" className="space-y-6">
          <Card className="p-6">
            <h2 className="mb-4 text-xl text-ink">{t('importHistory')}</h2>
            {importHistory.length === 0 ? (
              <div className="py-8 text-center text-muted">
                {t('noImportHistoryAvailable')}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{t('dateAlt')}</TableHead>
                      <TableHead>{t('fileName')}</TableHead>
                      <TableHead className="text-right">{t('records')}</TableHead>
                      <TableHead>{t('statusAlt')}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {importHistory.map((item, index) => (
                      <TableRow key={index}>
                        <TableCell>{item.date}</TableCell>
                        <TableCell>{item.fileName}</TableCell>
                        <TableCell className="text-right">{item.recordCount}</TableCell>
                        <TableCell>
                          {item.status === 'success' && (
                            <span className="inline-flex items-center gap-1 text-sm font-medium text-green">
                              <Check className="h-4 w-4" aria-hidden="true" />
                              {t('success')}
                            </span>
                          )}
                          {item.status === 'partial' && (
                            <span className="inline-flex items-center gap-1 text-sm font-medium text-chart-neg-strong">
                              <AlertCircle className="h-4 w-4" aria-hidden="true" />
                              {t('partial')}
                            </span>
                          )}
                          {item.status === 'failed' && (
                            <span className="inline-flex items-center gap-1 text-sm font-medium text-danger">
                              <X className="h-4 w-4" aria-hidden="true" />
                              {t('failed')}
                            </span>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </Card>
        </TabsContent>
      </Tabs>
    </PageWrapper>
  );
};

export default DataImport;
