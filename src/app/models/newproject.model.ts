export interface NewProject {
    projectName: string;
    projectDescription: string;
    salesOrderNumber: string;
    quoteNumber: string;
    projectStartDate: Date | null;
    projectCompletionDate: Date | null;
    clientName: string;
    clientPONumber: string;
    vendorPONumber: string;
    clientId: number | null;
    id: number | null;
    userName: string;    
}