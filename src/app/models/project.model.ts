export interface Project {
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
    projectManagerId: number | null;
    accountManagerId: number | null;
    salesManagerId: number | null;
    status: string | null;
    internalProjectName: string | null;
    grossProfit: number | null;
    totalAmount: number | null;
    projectType: string | null;
    projectOwner: string | null;
    materialProvided: string[] | null;
    otherMaterial: string | null; 
    userName: string; // Added userName to track the user who created or modified the project   
}